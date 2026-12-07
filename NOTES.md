What broke: Bangalore missed the alias list. "0-2 yrs" returned the last number, nums[-1], so fresher posts dropped. dedupe compared company, title, and city with their original case, so the same post came back twice.

What I changed: I lowercased the city before the alias lookup, and I used min() for the years. For duplicates I added .lower() on company, title, and city, and that passed the test. AI then told me to .strip() company and title, and to use normalize_city for the city instead of only .lower(), because Bangalore and Bengaluru were still two cities. I changed the key that way. I also added search(), GET /jobs, and the page with a city filter and a search box.

What I threw away: the duplicate key that only used .lower(), and a role dropdown. The task only asks for a city filter and a search box.
