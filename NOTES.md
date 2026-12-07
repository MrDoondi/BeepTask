What broke: Bangalore was not mapping to the alias list. Experience ranges returned the last number, nums[-1], instead of the minimum, so fresher posts dropped. The same company, title, and city came back twice when the case did not match.

What I changed: I used .lower() in normalize_city so the alias keys match. I switched the years line to min(). For duplicates I added .lower() on company, title, and city, and that passed the test. AI then showed me Bangalore and Bengaluru were still two cities, so I used normalize_city in the key instead of only .lower(). I also added search(), GET /jobs, and the page with a city filter and a search box.

What I threw away: a role dropdown. The task only asks for a city filter and a search box.