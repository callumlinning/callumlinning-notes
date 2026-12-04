# Fetches Chelsea's last result from football-data.org while the site
# builds, so the terminal's chelsea command can print it without visitors'
# browsers making any requests. It lands in site.data["chelsea"];
# _includes/terminal/commands/chelsea.html writes it into the page.
#
# football-data.org needs a free key, read from FOOTBALL_DATA_KEY (a
# repository secret for the deploy). Each result it gets is saved in
# .chelsea/result.json, and only a newer match replaces it, so a build
# without the key, or that football-data.org turns away, uses the saved
# result. Only with nothing saved is site.data["chelsea"] nil, which chelsea
# reports as "no result right now". The deploy keeps .chelsea/ between runs
# in the Actions cache (.github/workflows/deploy.yml). Spec: "chelsea" in
# _specs/terminal.md
#
# With CHELSEA_FIXTURE set to a JSON file, that file is used instead.

require "fileutils"
require "json"
require "net/http"
require "time"

module ChelseaResult
  TEAM = 61 # Chelsea, in football-data.org's ids
  URL = "https://api.football-data.org/v4/teams/#{TEAM}/matches?status=FINISHED".freeze

  # `jekyll serve` rebuilds on every change; reuse the result for an hour
  # rather than asking again each time
  CACHE_SECONDS = 3600
  @cached = nil
  @cached_at = nil

  def self.result(source)
    # the checks build with a fixed result, so they give the same output on
    # every run (checks/fixtures/chelsea.json)
    fixture = ENV["CHELSEA_FIXTURE"]
    return JSON.parse(File.read(fixture)) if fixture && !fixture.empty?

    return @cached if @cached_at && Time.now - @cached_at < CACHE_SECONDS

    @cached = latest(File.join(source, ".chelsea", "result.json"))
    @cached_at = Time.now # don't ask again on every rebuild, even after a failure
    @cached
  end

  # the newer of what football-data.org gives now and what was saved,
  # saving it if it's new. The saved file wraps the result with when the
  # match kicked off, to tell which is newer
  def self.latest(path)
    saved = read_saved(path)
    begin
      fresh = fetch
    rescue StandardError => e
      note = saved ? "using the saved #{saved['result']['home']} v #{saved['result']['away']}" : "nothing saved, so chelsea will say so"
      Jekyll.logger.warn "Chelsea:", "couldn't get the last result (#{e.message}); #{note}"
      return saved&.dig("result")
    end

    if saved.nil? || Time.parse(fresh["played"]) > Time.parse(saved["played"])
      FileUtils.mkdir_p(File.dirname(path))
      File.write(path, JSON.pretty_generate(fresh))
      return fresh["result"]
    end
    saved["result"]
  end

  # the saved file, or nil when there's none or it can't be used, so a bad
  # file is replaced by the next result rather than failing the build
  def self.read_saved(path)
    return nil unless File.exist?(path)

    saved = JSON.parse(File.read(path))
    Time.parse(saved["played"]) && saved["result"]["home"] && saved
  rescue StandardError => e
    Jekyll.logger.warn "Chelsea:", "ignoring #{path} (#{e.message})"
    nil
  end

  def self.fetch
    key = ENV["FOOTBALL_DATA_KEY"]
    raise "FOOTBALL_DATA_KEY isn't set" if key.nil? || key.empty?

    uri = URI(URL)
    response = Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 5, read_timeout: 15) do |http|
      http.get(uri.request_uri, "X-Auth-Token" => key)
    end
    raise "football-data.org said #{response.code}" unless response.is_a?(Net::HTTPSuccess)

    match = JSON.parse(response.body)["matches"].max_by { |m| Time.parse(m["utcDate"]) }
    raise "no finished matches this season yet" unless match

    { "played" => match["utcDate"], "result" => shape(match) }
  end

  # "Chelsea", "2–1", and so on. A shootout's fullTime adds the penalties
  # in, so the score is regular time plus extra time, with the shootout
  # given on its own
  def self.shape(match)
    score = match["score"]
    home_goals, away_goals =
      if score["duration"] == "PENALTY_SHOOTOUT"
        %w[home away].map { |side| score["regularTime"][side].to_i + score.dig("extraTime", side).to_i }
      else
        [score["fullTime"]["home"], score["fullTime"]["away"]]
      end
    home = match["homeTeam"]["id"] == TEAM

    penalties = nil
    if score["duration"] == "PENALTY_SHOOTOUT"
      ours, theirs = home ? %w[home away] : %w[away home]
      won = score["penalties"][ours] > score["penalties"][theirs]
      penalties = "#{won ? 'won' : 'lost'} #{score['penalties'][ours]}–#{score['penalties'][theirs]} on penalties"
    end

    {
      "home" => match["homeTeam"]["shortName"] || match["homeTeam"]["name"],
      "away" => match["awayTeam"]["shortName"] || match["awayTeam"]["name"],
      "score" => "#{home_goals}–#{away_goals}",
      "date" => Time.parse(match["utcDate"]).utc.strftime("%-d %b %Y"),
      "competition" => match["competition"]["name"],
      "venue" => home ? "Stamford Bridge" : "away",
      "penalties" => penalties,
    }
  end

  class Generator < Jekyll::Generator
    priority :highest

    def generate(site)
      site.data["chelsea"] = ChelseaResult.result(site.source)
    end
  end
end
