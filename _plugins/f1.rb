# Fetches the last finished Formula 1 race's podium from OpenF1 while the
# site builds, so the terminal's f1 command can print it without visitors'
# browsers making any requests. It lands in site.data["f1"];
# _includes/terminal/commands/f1.html writes it into the page.
#
# The site rebuilds on every push and daily at 06:00, so the podium is at
# most a day old. If OpenF1 can't be reached, the build carries on and
# site.data["f1"] is nil, which f1 reports as "no results right now".
#
# With F1_FIXTURE set to a JSON file, that file is used instead of OpenF1.

require "json"
require "net/http"
require "time"

module F1Podium
  API = "https://api.openf1.org/v1/"

  # `jekyll serve` rebuilds on every change; reuse the result for an hour
  # rather than asking OpenF1 again each time
  CACHE_SECONDS = 3600
  @cached = nil
  @cached_at = nil

  def self.podium
    # the checks build with a saved podium, so they give the same result on
    # every run whatever OpenF1 says (checks/fixtures/f1.json)
    fixture = ENV["F1_FIXTURE"]
    return JSON.parse(File.read(fixture)) if fixture && !fixture.empty?

    return @cached if @cached_at && Time.now - @cached_at < CACHE_SECONDS

    @cached = fetch
    @cached_at = Time.now
    @cached
  rescue StandardError => e
    Jekyll.logger.warn "F1:", "couldn't get the last race (#{e.message}); f1 will say so"
    @cached_at = Time.now # don't retry on every rebuild while it's down
    @cached = nil
  end

  # OpenF1's free tier allows about 3 requests a second, so these go one at
  # a time, and a 429 (too many) waits a second and tries again, twice
  def self.get(path, tries = 3)
    uri = URI(API + path)
    response = Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 5, read_timeout: 15) do |http|
      http.get(uri.request_uri)
    end
    if response.code == "429" && tries > 1
      sleep 1
      return get(path, tries - 1)
    end
    raise "OpenF1 said #{response.code} to #{path}" unless response.is_a?(Net::HTTPSuccess)

    JSON.parse(response.body)
  end

  # the races that have finished, newest first. Early in a season there may
  # be fewer than two this year, so last year's are added then
  def self.finished_races
    year = Time.now.utc.year
    finished = lambda do |races|
      races
        .reject { |race| race["is_cancelled"] || Time.parse(race["date_end"]) > Time.now }
        .sort_by { |race| Time.parse(race["date_end"]) }
        .reverse
    end

    races = finished.call(get("sessions?session_name=Race&year=#{year}"))
    return races if races.length >= 2

    races + finished.call(get("sessions?session_name=Race&year=#{year - 1}"))
  end

  # seconds to "4:52" or "1:23:58"
  def self.duration(total)
    total = total.round
    h, rest = total.divmod(3600)
    m, s = rest.divmod(60)
    h.positive? ? format("%d:%02d:%02d", h, m, s) : format("%d:%02d", m, s)
  end

  def self.fetch
    # the newest finished race can take a little while to get its results,
    # so fall back to the one before it
    race = results = nil
    finished_races.first(2).each do |r|
      race = r
      results = get("session_result?position%3C=3&session_key=#{race['session_key']}")
      break unless results.empty?
    end
    raise "no results yet" if results.nil? || results.empty?

    drivers = get("drivers?session_key=#{race['session_key']}")
    meeting = get("meetings?meeting_key=#{race['meeting_key']}").first

    podium = results.sort_by { |result| result["position"] }.map.with_index do |result, i|
      driver = drivers.find { |d| d["driver_number"] == result["driver_number"] } || {}
      gap = result["gap_to_leader"]
      {
        "position" => result["position"],
        "driver" => driver["first_name"] ? "#{driver['first_name']} #{driver['last_name']}" : "##{result['driver_number']}",
        "team" => driver["team_name"] || "",
        # the winner's race time, then everyone else's gap to them
        "time" => if i.zero? then duration(result["duration"])
                  elsif gap.is_a?(Numeric) then format("+%.3fs", gap)
                  else gap.to_s
                  end,
      }
    end

    {
      "name" => meeting&.dig("meeting_name") || "#{race['location']} Grand Prix",
      "date" => Time.parse(race["date_start"]).utc.strftime("%-d %b %Y"),
      "podium" => podium,
    }
  end

  class Generator < Jekyll::Generator
    priority :highest

    def generate(site)
      site.data["f1"] = F1Podium.podium
    end
  end
end
