---
# built from _includes/terminal/code.html; see _includes/terminal.html
---
{%- capture code %}{% include terminal/code.html %}{% endcapture -%}
{% include tag-contents.html html=code tag="script" wrap=true %}
