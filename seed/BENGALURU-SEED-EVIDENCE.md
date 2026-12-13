# Bengaluru seed evidence

Verified on 2026-12-13 from public company hiring boards. Each addition below had at least one active posting whose board location was Bengaluru or Bangalore when checked. The board URLs are the `seedSourceUrl` values used by the importer. Domains were checked against the linked official company site. No stage or funding claims are made here.

| Company | Domain | Official site | Hiring board | Example Bengaluru postings |
| --- | --- | --- | --- | --- |
| Britive | `britive.com` | [britive.com](https://www.britive.com/) | [Greenhouse](https://job-boards.greenhouse.io/britive) | Engineering Manager; Senior QA Engineer; Software Engineer (Cloud) |
| CommerceIQ | `commerceiq.ai` | [commerceiq.ai](https://www.commerceiq.ai/) | [Greenhouse](https://job-boards.greenhouse.io/commerceiq) | Data Scientist II; Machine Learning Engineer III; Software Development Engineer III |
| Instawork | `instawork.com` | [instawork.com](https://www.instawork.com/) | [Greenhouse](https://job-boards.greenhouse.io/instawork) | Senior Software Engineer - E3; Engineering Manager/Senior Engineering Manager - Instawork Robotics; Staff Software Engineer |
| KRAFTON India | `krafton.in` | [krafton.in](https://krafton.in/) | [Greenhouse](https://job-boards.greenhouse.io/kraftonindia) | InfoSec Engineer; Product Manager; Senior Product Manager |
| OpenFX | `openfx.com` | [openfx.com](https://www.openfx.com/company) | [Greenhouse](https://job-boards.greenhouse.io/openfx) | Engineering Manager - Application Platform; Senior Backend Engineer (L3) - Revenue; Product Operations |
| Quince | `quince.com` | [quince.com](https://www.quince.com/) | [Greenhouse](https://job-boards.greenhouse.io/quince) | Engineering Manager (Data Engineering); Principal Engineer; Senior Engineering Manager - Backend |
| RhythmX AI | `rhythmx.ai` | [rhythmx.ai](https://rhythmx.ai/) | [Greenhouse](https://job-boards.greenhouse.io/rhythmx-ai) | DevOps Engineer; Senior AI QA Engineer; Senior Data Engineer |
| Acceldata | `acceldata.io` | [acceldata.io](https://www.acceldata.io/) | [Lever](https://jobs.lever.co/acceldata) | Senior AI Engineer - Backend Engineering (Agentic AI); Senior SDET - Backend Automation (Kafka/Spark); Principal Engineer - Open Source Data Platform |
| Doxel | `doxel.ai` | [doxel.ai](https://doxel.ai/) | [Lever](https://jobs.lever.co/doxel) | Director of Engineering - India; Full Stack Software Engineer, India; Software Engineer Frontend, India |
| Neuron7 | `neuron7.ai` | [neuron7.ai](https://www.neuron7.ai/) | [Lever](https://jobs.lever.co/neuron7) | Frontend Engineer; Lead Product Manager - Agentic Experiences; Senior Java Backend Engineer - Platform Engineering |
| Abnormal AI | `abnormal.ai` | [abnormal.ai](https://abnormal.ai/) | [Ashby](https://jobs.ashbyhq.com/Abnormal.ai) | Senior Software Engineer - Multi-Product Platform; Staff Software Engineer - MPP Growth; Software Engineer 1 |
| Ethos | `ethos.com` | [ethos.com](https://www.ethos.com/) | [Greenhouse](https://job-boards.greenhouse.io/ethoslife) | Principal Data Analyst; Senior Software Engineer; Principal Product Manager, Consumer |
| Pippin Technologies India | `pippintechnologies.com` | [pippintechnologies.com](https://pippintechnologies.com/) | [Greenhouse](https://job-boards.greenhouse.io/pippintitleindia) | JavaScript Developer - Front-end |
| Sigmoid | `sigmoid.com` | [sigmoid.com](https://www.sigmoid.com/) | [Greenhouse](https://job-boards.greenhouse.io/sigmoid) | Data Scientist; Technical Lead; Technical Lead (Full Stack) |
| StockX | `stockx.com` | [stockx.com](https://stockx.com/) | [Greenhouse](https://job-boards.greenhouse.io/stockx) | Software Development Engineer in Test - Buyer Experience; Software Development Engineer in Test - Platform; Senior Accountant-Revenue & Platform Accounting |

## Verification method

- Greenhouse boards were read from the public `boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true` endpoint used by the project's Greenhouse adapter. Current posting locations and titles were checked in the response.
- Lever boards were read from the public `api.lever.co/v0/postings/{slug}?mode=json` endpoint used by the project's Lever adapter. Current posting locations and titles were checked in the response.
- Ashby boards were read from the public `api.ashbyhq.com/posting-api/job-board/{slug}?includeCompensation=true` endpoint used by the project's Ashby adapter. Current posting locations and titles were checked in the response.
- Official company sites were checked for the canonical company domains shown above. The ATS company slug and the company domain are separate values; the domain values identify the company site, not the ATS host.

This is a point-in-time record. Hiring boards can change after verification; rerun `npm run poll:ats` to refresh available postings.

## Coverage recheck and additional boards ? 2026-12-13

Rechecked all 62 existing seed entries using each configured public ATS endpoint and the project adapter, with the same case-insensitive `bengaluru|bangalore` location test used by the app. **56 of 62** returned at least one matching normalized location; 5 returned no match and 1 is a careers-page source outside this ATS check. A location match is a point-in-time proxy for coverage, not proof of a recent hiring signal or funding; jobs can list multiple locations. No database was read or written.

The following four unique companies were researched from public Greenhouse boards, checked through the adapter and matched to their company sites. They bring the seed to **66 companies**, of which **60** had at least one matching normalized location at this check. This is **40 short of 100 matching companies** (and 34 short of 100 seed entries); the target was not reached in this research pass.

| Company | Official site | Public board | Example matching posting | Matching postings |
| --- | --- | --- | --- | ---: |
| Prodigal | [prodigaltech.com](https://www.prodigaltech.com/) | [Greenhouse](https://job-boards.greenhouse.io/prodigal) | [Applied AI Engineer](https://job-boards.greenhouse.io/prodigal/jobs/5073194007) | 6 |
| Emergent Labs | [emergent.sh](https://emergent.sh/about-us) | [Greenhouse](https://job-boards.greenhouse.io/emergentlabsinc) | [Senior Software Engineer - Backend](https://job-boards.greenhouse.io/emergentlabsinc/jobs/4030460009) | 22 |
| Eudia | [eudia.com](https://www.eudia.com/company/about) | [Greenhouse](https://job-boards.greenhouse.io/eudia) | [Implementation Engineer](https://job-boards.greenhouse.io/eudia/jobs/4223159009) | 4 |
| Skild AI | [skild.ai](https://www.skild.ai/) | [Greenhouse](https://job-boards.greenhouse.io/skildai-careers) | [Computer Vision AI & ML Engineer](https://job-boards.greenhouse.io/skildai-careers/jobs/5031480008) | 11 |

### Existing seed: matching feeds

Counts below are normalized location matches, not necessarily distinct roles exclusively in Bengaluru. Example links are current at the time of checking.

| Company | Provider | Matching postings | Example |
| --- | --- | ---: | --- |
| Razorpay | greenhouse | 14 | [Communication Designer](https://job-boards.greenhouse.io/razorpaysoftwareprivatelimited/jobs/4754926005) ? Bengaluru |
| Groww | greenhouse | 10 | [Assistant Manager - Internal Audit](https://job-boards.eu.greenhouse.io/groww/jobs/4970739101) ? Bengaluru-VTP, India |
| InMobi | greenhouse | 36 | [Applied Scientist III](https://job-boards.greenhouse.io/inmobi/jobs/8156285) ? Bangalore |
| Glance | greenhouse | 12 | [Applied Scientist III - Recommendation Systems](https://job-boards.greenhouse.io/glance/jobs/7528890) ? Bangalore |
| Observe.AI | greenhouse | 4 | [Director, Accounting](https://www.observe.ai/position?gh_jid=5469707008) ? Bengaluru |
| Sarvam AI | ashby | 34 | [Software Development Engineer 2, API](https://jobs.ashbyhq.com/sarvam/f46a00ea-a25b-478d-92b9-7a2deb129f5b) ? Bengaluru |
| Composio | ashby | 4 | [Member of Technical Staff - Enterprise Platform](https://jobs.ashbyhq.com/composio/74cf1b48-86e9-4454-8c4e-cb2038ed0049) ? Bangalore |
| SpotDraft | ashby | 8 | [Software Development Engineer III \| Backend](https://jobs.ashbyhq.com/spotdraft/62a79224-efa6-4a0d-8cfc-29ab3fc48f7d) ? SpotDraft HQ, Bengaluru |
| Bolna | ashby | 9 | [AI Solutions Engineer](https://jobs.ashbyhq.com/bolna/131e206f-3fd9-4905-9f4c-c3fdc4c32cc9) ? Bengaluru; Delhi |
| Giga ML | ashby | 1 | [Operations Manager](https://jobs.ashbyhq.com/GigaML/96445647-5946-40b6-a988-7689dfc189e3) ? Bangalore |
| CRED | lever | 3 | [fraud analytics engineer](https://jobs.lever.co/cred/913a6616-78c9-4ca3-8c92-67ddea8a80df) ? bengaluru |
| Meesho | lever | 59 | [AM/ Manager - Risk & Decision Science](https://jobs.lever.co/meesho/7d9af9b5-c1c7-48ec-bbb5-9b25e49f6596) ? Bangalore, Karnataka |
| FamPay | lever | 10 | [Data Analyst](https://jobs.lever.co/fampay/811d4537-ade2-43fa-83c5-e2d07839b402) ? Bengaluru |
| Pocket FM | lever | 2 | [Director - Analytics](https://jobs.lever.co/pocketfm/2436065b-281d-4347-8366-9a60b99dc5a5) ? Bangalore |
| Mindtickle | lever | 8 | [AI Product Engineer](https://jobs.lever.co/mindtickle/864ac315-d7c5-4cd5-ab44-0e33d08f48f1) ? Pune, Maharashtra; Bengaluru, Karnataka |
| Hevo Data | lever | 34 | [Account Executive](https://jobs.lever.co/hevodata/cfdb183c-e9f4-4877-8b8c-bd7a3b4a7fde) ? Bangalore, India |
| Dozee | lever | 16 | [Assistant Manager - Controllership](https://jobs.lever.co/dozee/9da2d0a9-6649-4bf3-9b4e-8caf3dca3bd3) ? Bangalore |
| Clueso | ashby | 2 | [Senior Product Designer](https://jobs.ashbyhq.com/clueso/b0e86aa8-0d88-4f6d-b70b-3c718a9db78d) ? Bengaluru |
| Cardboard | ashby | 7 | [Backend Engineer](https://jobs.ashbyhq.com/cardboard/71a37ec3-d1df-4769-b018-a1c8f986bc1f) ? Bengaluru |
| Bureau | ashby | 12 | [Product Manager (Transaction Monitoring)](https://jobs.ashbyhq.com/bureau/660a0bbc-d266-4b9b-b3e1-c93310562555) ? Bangalore |
| Ema | ashby | 12 | [Solutions Architect](https://jobs.ashbyhq.com/ema/aefe11bd-3e23-401b-a08b-b75729a3c3e4) ? India - Bengaluru |
| Smallest AI | ashby | 1 | [Software Engineer - Systems and Reliablity](https://jobs.ashbyhq.com/smallest/f0879803-4119-4278-bcfc-4f0b25df943b) ? Bengaluru |
| Tekion | ashby | 50 | [Manager, Engineering - BE](https://jobs.ashbyhq.com/Tekion/e7d565d0-ef7a-4f2a-91b6-d03ed7ea9c60) ? Bangalore HQ |
| CloudSEK | greenhouse | 13 | [Customer Threat Advisor - Intern (Offensive)](https://job-boards.greenhouse.io/cloudsek/jobs/6272366004) ? Bengaluru, Karnataka, India |
| TrueFoundry | greenhouse | 3 | [Developer Relations Engineer](https://app.careerpuck.com/job-board/truefoundry/job/5484575008?gh_jid=5484575008) ? Bengaluru, Karnataka, India |
| Zeta | lever | 13 | [Director – Enterprise Applications, Integration, AI & IT Infrastructure](https://jobs.lever.co/zeta/500c585f-65ba-4f6a-b515-7d73680038c3) ? Bangalore - DD |
| Fynd | keka | 1 | [Sales Expert – Commerce Platform](https://fynd.keka.com/careers/jobdetails/134788) ? Bengaluru; Chennai; Hyderabad |
| Jupiter | keka | 7 | [Senior Product Designer](https://jupiter.keka.com/careers/jobdetails/148284) ? Europa Bangalore |
| Kuku FM | keka | 7 | [AI Sound Engineer](https://kukufm.keka.com/careers/jobdetails/96151) ? Bengaluru HQ |
| Mihup | keka | 5 | [Conversational Designer](https://mihup.keka.com/careers/jobdetails/170685) ? Bengaluru |
| Niyo | keka | 13 | [Associate - Paid Media](https://niyo.keka.com/careers/jobdetails/100072) ? Bengaluru |
| Nurix AI | keka | 4 | [Enterprise Delivery Lead Engineer](https://nurix.keka.com/careers/jobdetails/84361) ? Bengaluru |
| Peoplebox | keka | 6 | [Associate Product Manager (APM)](https://peoplebox.keka.com/careers/jobdetails/138469) ? BANGALORE |
| Signzy | keka | 10 | [SRE Manager/Lead](https://signzy.keka.com/careers/jobdetails/144348) ? Bengaluru |
| Skit AI | keka | 9 | [Builder – AI Agents](https://skit.keka.com/careers/jobdetails/173538) ? Bangalore |
| Skylark Drones | keka | 15 | [CAD - Specialist](https://skylarkdrones.keka.com/careers/jobdetails/131669) ? Bengaluru |
| SuperK | keka | 6 | [Relationship Manager – Supply & Partnerships](https://superk.keka.com/careers/jobdetails/149770) ? CO-Bangalore |
| Teachmint | keka | 15 | [Associate – L2 Service Operations](https://teachmint.keka.com/careers/jobdetails/148563) ? Bangalore |
| Toddle | keka | 9 | [Product Operations Lead](https://toddle.keka.com/careers/jobdetails/93738) ? Bangalore |
| WebEngage | keka | 3 | [Growth Analyst](https://webklipper.keka.com/careers/jobdetails/98823) ? Bangalore office; Gurgaon office; Head Office - Mumbai |
| Zluri | keka | 3 | [Senior Data Engineer](https://zluri.keka.com/careers/jobdetails/45924) ? Bangalore |
| Britive | greenhouse | 8 | [Engineering Manager](https://job-boards.greenhouse.io/britive/jobs/4338334004) ? Bengaluru, India |
| CommerceIQ | greenhouse | 9 | [Data Scientist II](https://job-boards.greenhouse.io/commerceiq/jobs/8045882003) ? Bengaluru, Karnataka, India |
| Instawork | greenhouse | 41 | [Assistant Manager - Operations - Instawork Robotics Labs](https://job-boards.greenhouse.io/instawork/jobs/4686774006) ? Bengaluru, Karnataka, India |
| KRAFTON India | greenhouse | 5 | [InfoSec Engineer](https://job-boards.greenhouse.io/kraftonindia/jobs/8884891002) ? Bengaluru |
| OpenFX | greenhouse | 17 | [Commercial Counsel-India](https://job-boards.greenhouse.io/openfx/jobs/5484283008) ? Bengaluru |
| Quince | greenhouse | 13 | [Engineering Manager (Data Engineering)](https://job-boards.greenhouse.io/quince/jobs/5428527008) ? Bengaluru, Karnataka, India |
| RhythmX AI | greenhouse | 6 | [DevOps Engineer](https://job-boards.greenhouse.io/rhythmx-ai/jobs/5475165008) ? Bengaluru, Karnataka, India |
| Acceldata | lever | 17 | [Accountant / Senior Accountant - US Accounting](https://jobs.lever.co/acceldata/5ccb4d08-ba03-416c-82d4-38f253df4e6c) ? Bengaluru |
| Doxel | lever | 4 | [Construction Schedule Analyst](https://jobs.lever.co/doxel/f4bf4bd1-4e0c-402f-9ed2-be9943859cbb) ? Bengaluru, Karnataka |
| Neuron7 | lever | 12 | [Data Annotation](https://jobs.lever.co/neuron7/a264f1d8-80ce-44ee-abaa-6029af1fa7ed) ? Bengaluru |
| Abnormal AI | ashby | 6 | [Senior Software Engineer - Multi-Product Platform](https://jobs.ashbyhq.com/Abnormal.ai/b7d4b024-df4b-4a9d-9e0b-d2ed458b8cbb) ? Bengaluru, India - Hybrid |
| Ethos | greenhouse | 36 | [Brand Reputation Associate](https://job-boards.greenhouse.io/ethoslife/jobs/8921949002) ? Bangalore, India |
| Pippin Technologies India | greenhouse | 1 | [JavaScript Developer - Front-end](https://job-boards.greenhouse.io/pippintitleindia/jobs/4897310004) ? Bengaluru, Karnataka, India |
| Sigmoid | greenhouse | 42 | [Associate Director - Delivery](https://job-boards.greenhouse.io/sigmoid/jobs/8622021002) ? Bengaluru, Karnataka, India |
| StockX | greenhouse | 5 | [Don’t See the Right Role? Join Our Talent Community!](https://job-boards.greenhouse.io/stockx/jobs/8929899002) ? Bangalore, India; Detroit, MI; Douglasville, GA; Eindhoven, Netherlands; Hong Kong, China; London, United Kingdom; Mississauga, ON, Canada; Remote, Netherlands; Remote, United Kingdom; Remote, USA; Tempe, AZ; West Caldwell, NJ |

### Existing seed: no match or not checked by an ATS adapter

| Company | Result |
| --- | --- |
| SigNoz | ashby feed returned 15 postings, none with Bengaluru/Bangalore in the adapter's normalized location. |
| Zerodha | Careers-page source; no supported ATS feed configured, so not counted. |
| DevRev | greenhouse feed returned 1 postings, none with Bengaluru/Bangalore in the adapter's normalized location. |
| Digantara | keka feed returned 1 postings, none with Bengaluru/Bangalore in the adapter's normalized location. |
| Eloelo | keka feed returned 46 postings, none with Bengaluru/Bangalore in the adapter's normalized location. |
| Frido | keka feed returned 37 postings, none with Bengaluru/Bangalore in the adapter's normalized location. |

These are feed and location results, not assertions that these companies have no Bengaluru office or openings. No corrections were inferred from a zero match.

## Additional live boards — 2026-12-13

These additions were verified from the employers' public ATS feeds. Each has at least one Bengaluru posting with the board's publication date within the inclusive 30-day window ending 2026-12-13. The Workable integration uses its documented public careers widget; the feed's `published_on` field is used as the authoritative posting date. Its `apply.workable.com/robots.txt` allows all paths.

| Company | Domain | Official site | Hiring board | Recent Bengaluru posting | Date |
| --- | --- | --- | --- | --- | --- |
| Abundant | `abundant.ai` | [abundant.ai](https://abundant.ai/) | [Ashby](https://jobs.ashbyhq.com/abundant) | [Applied Researcher](https://jobs.ashbyhq.com/abundant/8ad7444f-5d60-4fc6-9b77-626acb7ff804) | 2026-11-20 |
| Trail | `trailhq.com` | [trailhq.com](https://trailhq.com/) | [Ashby](https://jobs.ashbyhq.com/trailhq) | [Senior Brand Marketing Manager](https://jobs.ashbyhq.com/trailhq/d0f01db0-7e29-4984-ac3f-d80de4c08ff7) | 2026-11-25 |
| Lokal | `lokalapps.com` | [lokalapps.com](https://www.lokalapps.com/) | [Workable](https://apply.workable.com/lokal-app/) | [Executive - Influencer Marketing (AstroLokal) (M)](https://apply.workable.com/j/07E2591E1A) | 2026-12-11 |

The three feeds returned 1, 2, and 27 Bengaluru postings within the 30-day window respectively at verification time. These counts are point-in-time snapshots. Workable's API/help documentation describes the unauthenticated widget endpoints as the public careers-page integration and its robots file permits access. We did not use a login, API key, paywall, or access workaround.
