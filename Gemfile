source "https://rubygems.org"

gem "jekyll"
gem "webrick"

# loaded by Jekyll on its own; lets a note keep its old address after its
# slug is shortened (redirect_from in the front matter)
group :jekyll_plugins do
  gem "jekyll-redirect-from"
end

# Windows has no system timezone data for _config.yml's timezone
platforms :windows do
  gem "tzinfo", ">= 1", "< 3"
  gem "tzinfo-data"
end
