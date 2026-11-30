# AI notes

- Student: Supplied the Bangladesh dengue dataset and source, chose to exclude 2020 from model fitting because its counts were unusually low, and provided the CC BY 4.0 license.
- Student: Chose the question about reported dengue cases and deaths over time; initial guess: "not sure." Chose a monthly Poisson case-count model with one average-rate parameter per month, and locked 2025 as the test set. Deaths are shown as history only.
- AI assistant using Copilot SDK in VS Code: Replaced the earlier 2026 forecast page with an accessible dashboard for annual case/death trends, monthly model expectations, and a final 2025 test comparison. Added source/license attribution and cautions that the data are historical and the model is not medical advice or a live alert.
- Student: Requested a public GitHub repository named `pai-final-project` with an MIT License.
- AI assistant using Copilot SDK in VS Code: Initialized the local Git repository on `main`, added the MIT License, and linked the site to `https://github.com/Samin-yasar/pai-final-project`. Confirmed that the public GitHub repository exists and is empty.
- Student: Chose `pai1.samin-yasar.dev` as the desired public domain.
- AI assistant using Copilot SDK in VS Code: Configured the Vite app for a domain-root deployment, and documented build and custom-domain setup.
- Student: Asked for a project thumbnail.
- AI assistant using Copilot SDK in VS Code: Created an accessible, 1280 × 720 SVG thumbnail and matching PNG following the supplied sample's short title and safe-area guidance; included the dashboard's historical totals and held-out 2025 model test.
- Student: Pointed out that the top data-explorer label extended past its pill border and asked for a precise safe-area check.
- AI assistant using Copilot SDK in VS Code: Shortened and resized the top label pill, inset the right dashboard panel from the safe-area border, moved the footer line above the bottom safe-area edge, and regenerated the PNG.
- Student: Selected the submission title “Dengue in Bangladesh: Trends and a Poisson Model” and noted that the old “Dengue, in context” branding did not match it.
- AI assistant using Copilot SDK in VS Code: Replaced the old working title with the student's chosen title across the site, page metadata, README, and thumbnail; added Stanford PAI 2026 final-project context to the thumbnail.
- Student: Asked for a smoother, more user-friendly page with less text at the top and clearer organization throughout.
- AI assistant: Reorganized the page into a compact introduction, historical summary cards, and three clearly numbered sections for trends, the model, and the 2025 test. Added responsive styling, keyboard focus states, subtle hover feedback, and reduced-motion support without changing the dataset or model.
