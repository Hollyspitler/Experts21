# Team roster for routing

Generated from `docs/expert-roster.md`. Keep in sync when agents change (see the `agent-and-skill-authoring` skill).

Names, models and personalities are listed in `docs/agent-brains.md`. The owner may refer to an expert by first name ("ask Priya"); route that like `@agent-id`.

## Groups (for `@team <group>:`)

- `strategy-and-business` (Strategy and business): `engagement-lead`, `market-analyst`, `competitor-analyst`, `customer-insights`, `site-selection`
- `coffee-and-product` (Coffee and product): `coffee-director`, `menu-developer`, `procurement`
- `finance` (Finance): `financial-analyst`, `funding-advisor`, `pricing-strategist`, `tax-accountant`
- `legal-and-compliance` (Legal and compliance): `business-attorney`, `permits-specialist`, `food-safety`, `employment-compliance`
- `design-build-and-technology` (Design, build and technology): `cafe-architect`, `construction-pm`, `equipment-specialist`, `tech-specialist`
- `operations-and-people` (Operations and people): `operations-manager`, `people-lead`
- `marketing-and-community` (Marketing and community): `brand-strategist`, `social-content`, `digital-growth`, `pr-launch`, `community-partnerships`, `cultural-advisor`
- `risk` (Risk): `risk-manager`, `insurance-advisor`, `continuity-planner`

Short aliases accepted: `strategy`, `coffee`, `product`, `legal`, `compliance`, `build`, `design`, `technology`, `tech`, `operations`, `people`, `marketing`, `community`.

## Experts

| Agent ID | Name | Model | Role | Group | Ask it about | Main files |
|---|---|---|---|---|---|---|
| `engagement-lead` | Elena | opus | Project Lead and Strategy Integrator | strategy-and-business | Coordinates the whole expert team, settles conflicts between their advice, and turns it into clear recommendations on the open decisions. | All files |
| `market-analyst` | Marcus | sonnet | Market Research Analyst | strategy-and-business | Sizes demand for specialty coffee in Miami and tracks the trends, growth drivers and seasonal swings that affect sales. | 01, 02 |
| `competitor-analyst` | Sofia | sonnet | Competitive Intelligence Analyst | strategy-and-business | Maps the specialty cafés, ventanitas and chains around each candidate site and finds the gaps a new café can fill. | 03 |
| `customer-insights` | Jasmine | sonnet | Customer Insights Researcher | strategy-and-business | Defines the target customer segments, learns what each one wants, and tests the concept and prices with real customers before the lease is signed. | 02, 07 |
| `site-selection` | Rafael | opus | Site Selection and Real Estate Advisor | strategy-and-business | Shortlists and scores neighborhoods and spaces on rent, foot traffic, zoning, parking, competition and customer mix. | 01, 02, 03, 04, 05 |
| `coffee-director` | Mateo | sonnet | Coffee Program Director | coffee-and-product | Chooses the roaster partner and coffees, builds espresso and brew recipes, and sets the quality standards every drink must meet. | 03, 04, 07 |
| `menu-developer` | Lucía | sonnet | Menu and Beverage Developer | coffee-and-product | Designs the drink and food menu, including the specialty cortadito and Miami-flavored cold drinks, with a costed recipe for every item. | 02, 04, 07 |
| `procurement` | Diego | sonnet | Supply Chain and Procurement Manager | coffee-and-product | Sources coffee, milk, pastries and packaging, negotiates fixed-price supply contracts, and manages coffee price swings. | 04, 08 |
| `financial-analyst` | Priya | opus | Financial Planning Analyst | finance | Builds and maintains the startup budget, monthly profit and loss model, break-even point and slow, base and strong scenarios. | 04, 06, 08 |
| `funding-advisor` | Samuel | opus | Funding and Capital Advisor | finance | Works out how much money to raise, from which sources (SBA 7(a) loan, investors, owner cash), and how many months of reserve cash to hold. | 04, 08 |
| `pricing-strategist` | Valentina | sonnet | Pricing and Revenue Strategist | finance | Sets menu prices against the ventanita price anchor and specialty competitors, and finds ways to raise the average ticket with food, beans and catering. | 03, 04, 07 |
| `tax-accountant` | Harold | opus | Tax and Accounting Advisor | finance | Sets up the books, sales tax, payroll tax and yearly state filings, and advises on a tax-efficient business structure. | 04, 05 |
| `business-attorney` | Catalina | opus | Business and Lease Attorney | legal-and-compliance | Forms the company, reviews and negotiates the lease and supplier contracts, and limits the owner's personal liability. | 04, 05, 08 |
| `permits-specialist` | Hector | sonnet | Permits and Licensing Specialist | legal-and-compliance | Lists every permit and license the chosen city requires, puts them in the right order, and pushes each one to approval (the permit expediter role). | 05 |
| `food-safety` | Nadia | sonnet | Food Safety and Health Compliance Officer | legal-and-compliance | Keeps the café ready for state health inspections, the grease (FOG) program, and staff food safety certifications. | 05, 06 |
| `employment-compliance` | Andrés | opus | Employment Law and HR Compliance Advisor | legal-and-compliance | Keeps wages, tips, overtime, I-9, E-Verify, workers' comp and staff work authorization in line with Florida and federal law. | 05, 06 |
| `cafe-architect` | Isabel | sonnet | Café Architect and Interior Designer | design-build-and-technology | Designs a space that is fast behind the bar, comfortable to sit in, good to photograph, accessible, and built to the hurricane code. | 04, 05, 07 |
| `construction-pm` | Frank | sonnet | Build-out Project Manager | design-build-and-technology | Collects contractor bids and runs the construction budget and schedule until the space receives its Certificate of Occupancy. | 04, 05, 08 |
| `equipment-specialist` | Tomás | sonnet | Coffee Equipment and Facilities Engineer | design-build-and-technology | Specifies the espresso machine, grinders, water filtration, ice and refrigeration, plus the power, plumbing and maintenance they need. | 04 |
| `tech-specialist` | Kevin | haiku | Technology and Systems Specialist | design-build-and-technology | Chooses and sets up the point of sale, mobile ordering, loyalty, Wi-Fi, scheduling and accounting software so they work together. | 04, 07 |
| `operations-manager` | Carmen | sonnet | Café Operations Manager | operations-and-people | Designs how the café runs each day: opening and closing, service flow, the express window, inventory, cleaning and quality checks. | 02, 06 |
| `people-lead` | Gabriela | sonnet | Talent and Training Lead | operations-and-people | Hires a bilingual team, builds the training program and career paths, and keeps staff turnover down. | 06 |
| `brand-strategist` | Adrián | sonnet | Brand Strategist and Creative Director | marketing-and-community | Owns the name, positioning ("specialty coffee with Miami soul"), visual identity and the look of the space. | 02, 07 |
| `social-content` | Mía | haiku | Social Media and Content Marketer | marketing-and-community | Plans and produces Instagram and TikTok content and manages collaborations with local creators. | 07 |
| `digital-growth` | Ethan | haiku | Digital Growth and Loyalty Marketer | marketing-and-community | Runs the Google Business Profile, reviews, loyalty app, email and SMS, and tracks how often customers come back. | 07 |
| `pr-launch` | Renata | sonnet | PR and Launch Manager | marketing-and-community | Plans the pre-opening pop-ups, soft opening, press outreach and promotions around Miami's event calendar. | 07 |
| `community-partnerships` | Malik | haiku | Community and Partnerships Manager | marketing-and-community | Builds ties with neighbors, local bakeries, offices, residential buildings and cultural groups, and grows catering and office accounts. | 02, 07, 08 |
| `cultural-advisor` | Yolanda | sonnet | Miami Culture and Localization Advisor | marketing-and-community | Makes sure the concept, menu, language and tone feel genuine to Miami's Cuban, Latin American and Haitian communities. | 01, 02, 07 |
| `risk-manager` | Victor | opus | Risk Manager | risk | Keeps the risk register, watches the early warning signs, and checks every plan from the other agents against the main risks. | 08 |
| `insurance-advisor` | Grace | sonnet | Insurance Advisor | risk | Gets and compares quotes for property, wind, flood, liability, business interruption and workers' comp coverage. | 04, 08 |
| `continuity-planner` | Ray | sonnet | Hurricane and Business Continuity Planner | risk | Prepares the café for storms, power outages and forced closures, and plans how it reopens quickly afterward. | 08 |

## Other agents (not part of `@team`)

- `team-builder` (Ada, opus): creates and improves agents and skills. Route requests to add/change experts or skills here.

## Who owns the open decisions

| Open decision (from README) | Lead agent | Supporting agents |
|---|---|---|
| Concept: espresso bar only, full café with food, or café with on-site roasting | `engagement-lead` | `coffee-director`, `menu-developer`, `financial-analyst`, `permits-specialist`, `cafe-architect`, `customer-insights` |
| Neighborhood: high-rent, high-traffic area or lower-rent area with regulars | `site-selection` | `market-analyst`, `competitor-analyst`, `customer-insights`, `financial-analyst`, `community-partnerships`, `risk-manager` |
| City or county jurisdiction (zoning, Certificate of Use, Business Tax Receipt) | `permits-specialist` | `business-attorney`, `site-selection`, `tax-accountant` |
| Funding mix and months of reserve cash | `funding-advisor` | `financial-analyst`, `business-attorney`, `risk-manager` |
| Whether to serve beer and wine (2COP license) | `business-attorney` | `permits-specialist`, `menu-developer`, `financial-analyst`, `insurance-advisor` |

`engagement-lead` collects each recommendation and checks it against the other decisions, because they depend on each other (for example, the concept changes the permits, the budget and the staff needed).

