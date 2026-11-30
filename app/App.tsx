import {useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {FaGithub} from 'react-icons/fa';
import monthlyData from './dengue_monthly_2020_2025.json';
import './App.css';

type MonthlyRecord = {
  year: number;
  month: number;
  infected: number;
  deaths: number;
};

type DisplayMetric = 'infected' | 'deaths';

const records = monthlyData as MonthlyRecord[];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const trainingStart = 2021;
const trainingEnd = 2024;
const testYear = 2025;
const repositoryUrl = 'https://github.com/Samin-yasar/pai-final-project';
const historicalRows = records.filter(row => row.year < testYear);
const trainingRows = records.filter(row => row.year >= trainingStart && row.year <= trainingEnd);
const testRows = records.filter(row => row.year === testYear);
const annualHistory = Array.from({length: testYear - 2020}, (_, index) => {
  const year = 2020 + index;
  const yearRows = historicalRows.filter(row => row.year === year);
  return {
    year: String(year),
    infected: yearRows.reduce((total, row) => total + row.infected, 0),
    deaths: yearRows.reduce((total, row) => total + row.deaths, 0),
  };
});

function averageForMonth(data: MonthlyRecord[], month: number): number {
  const values = data.filter(row => row.month === month).map(row => row.infected);
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function logFactorial(value: number): number {
  let total = 0;
  for (let count = 2; count <= value; count += 1) {
    total += Math.log(count);
  }
  return total;
}

function poissonLog10Probability(count: number, rate: number): number {
  if (rate === 0) return count === 0 ? 0 : Number.NEGATIVE_INFINITY;
  return (count * Math.log(rate) - rate - logFactorial(count)) / Math.LN10;
}

const forecast = monthNames.map((name, index) => {
  const month = index + 1;
  const expected = averageForMonth(trainingRows, month);
  const observed = testRows.find(row => row.month === month)?.infected;
  return {month, name, expected, observed};
});

const testScore = forecast.reduce((total, row) => {
  if (row.observed === undefined) return total;
  return total + poissonLog10Probability(row.observed, row.expected);
}, 0);

const historicalCaseTotal = annualHistory.reduce((total, row) => total + row.infected, 0);
const historicalDeathTotal = annualHistory.reduce((total, row) => total + row.deaths, 0);
const expectedTestYearTotal = forecast.reduce((total, row) => total + row.expected, 0);
const observedTestYearTotal = testRows.reduce((total, row) => total + row.infected, 0);
const testTotalDifference = expectedTestYearTotal - observedTestYearTotal;
const testPercentDifference = observedTestYearTotal > 0
  ? Math.abs(testTotalDifference / observedTestYearTotal * 100)
  : null;
const formatCount = (value: number) => Math.round(value).toLocaleString('en-US');
const chartAxisStyle = {fontSize: 16, fill: '#3e5149'};
const tooltipStyle = {fontSize: 16, borderRadius: 12, border: '1px solid #dce5df'};

export default function App() {
  const [metric, setMetric] = useState<DisplayMetric>('infected');
  const metricLabel = metric === 'infected' ? 'reported cases' : 'reported deaths';
  const chartColor = metric === 'infected' ? '#087f68' : '#b14d3e';

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top">Dengue in Bangladesh</a>
          <nav aria-label="Main navigation" className="main-nav">
            <a href="#trends">Trends</a>
            <a href="#model">Model</a>
            <a href="#test">2025 test</a>
          </nav>
        </div>
      </header>

      <main id="top" className="page-content">
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow">Probability for AI · Bangladesh</p>
            <h1 id="page-title">Dengue in Bangladesh: Trends and a Poisson Model</h1>
            <p className="hero-question">
              How have reported dengue cases and deaths changed over time?
            </p>
          </div>
          <p className="dataset-badge">72 monthly records <span aria-hidden="true">·</span> Jan 2020–Dec 2025</p>
        </section>

        <section className="summary-grid" aria-label="Historical summary through 2024">
          <article className="summary-card">
            <p className="card-label">Reported cases <span>2020–2024</span></p>
            <strong>{formatCount(historicalCaseTotal)}</strong>
            <p>Counts in the dataset, not every infection.</p>
          </article>
          <article className="summary-card">
            <p className="card-label">Reported deaths <span>2020–2024</span></p>
            <strong>{formatCount(historicalDeathTotal)}</strong>
            <p>Historical counts; deaths are not modeled.</p>
          </article>
          <article className="summary-card summary-card-accent">
            <p className="card-label">Held-back test year</p>
            <strong>2025</strong>
            <p>Kept separate from model training.</p>
          </article>
        </section>

        <section id="trends" aria-labelledby="trends-title" className="content-section">
          <div className="section-heading">
            <p className="eyebrow">01 <span aria-hidden="true">/</span> Explore</p>
            <h2 id="trends-title">Historical trends</h2>
            <p>Compare annual reported counts. The 2025 test year is kept out of this view.</p>
          </div>
          <div className="chart-toolbar">
            <label htmlFor="trend-metric">Show</label>
            <select
              id="trend-metric"
              value={metric}
              onChange={event => setMetric(event.target.value === 'deaths' ? 'deaths' : 'infected')}
            >
              <option value="infected">Reported cases</option>
              <option value="deaths">Reported deaths</option>
            </select>
          </div>
          <div role="img" aria-label={`Bar chart of annual ${metricLabel} in Bangladesh from 2020 through 2024`} className="chart-area chart-area-annual">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={annualHistory} margin={{top: 12, right: 16, bottom: 8, left: 12}}>
                <CartesianGrid stroke="#e4ebe6" strokeDasharray="4 4" />
                <XAxis dataKey="year" tick={chartAxisStyle} />
                <YAxis tick={chartAxisStyle} tickFormatter={value => Number(value).toLocaleString('en-US')} width={90} />
                <Tooltip formatter={value => formatCount(Number(value))} contentStyle={tooltipStyle} />
                <Bar dataKey={metric} name={metricLabel} fill={chartColor} radius={[7, 7, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="section-note">
            These are reported counts—not a rate per person. Changes can also reflect population, reporting, and other factors.
          </p>
        </section>

        <section id="model" aria-labelledby="model-title" className="content-section">
          <div className="section-heading">
            <p className="eyebrow">02 <span aria-hidden="true">/</span> Understand</p>
            <h2 id="model-title">A monthly Poisson model</h2>
            <p>
              For each month, reported cases follow a Poisson distribution with parameter λ (lambda), the expected
              count. Each λ is the average for that month from 2021–2024.
            </p>
          </div>
          <div className="explanation-grid">
            <div className="explanation-card">
              <h3>Training data</h3>
              <p>2021–2024 set the 12 monthly parameters. The 2020 counts are excluded because they are unusually low.</p>
            </div>
            <div className="explanation-card">
              <h3>Model assumptions</h3>
              <p>Monthly counts are independent, and each month’s average stays stable into the test year.</p>
            </div>
          </div>
          <div role="img" aria-label="Chart comparing each 2025 Poisson expected case count with the reported test-set count" className="chart-area chart-area-forecast">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={forecast} margin={{top: 12, right: 18, bottom: 8, left: 12}}>
                <CartesianGrid stroke="#e4ebe6" strokeDasharray="4 4" />
                <XAxis dataKey="name" tick={chartAxisStyle} />
                <YAxis tick={chartAxisStyle} tickFormatter={value => Number(value).toLocaleString('en-US')} width={90} />
                <Tooltip formatter={value => formatCount(Number(value))} contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{fontSize: 16, paddingTop: 10}} />
                <Bar dataKey="expected" name="Model expected cases" fill="#087f68" radius={[5, 5, 0, 0]} />
                <Line dataKey="observed" name="2025 reported cases (test)" stroke="#b14d3e" strokeWidth={3} dot={{r: 4}} connectNulls={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="section-note">
            Bars show expected population counts, not a promise or a personal risk estimate.
          </p>
        </section>

        <section id="test" aria-labelledby="test-title" className="content-section test-section">
          <div className="section-heading">
            <p className="eyebrow">03 <span aria-hidden="true">/</span> Check</p>
            <h2 id="test-title">The 2025 test</h2>
            <p>
              The locked test set was opened after the training rule was chosen. The score is the sum of the 12
              monthly log₁₀ probabilities; higher is better.
            </p>
          </div>
          <p className="test-result">
            The model expected {formatCount(Math.abs(testTotalDifference))} {testTotalDifference >= 0 ? 'more' : 'fewer'} cases
            than reported in 2025{testPercentDifference === null ? '.' : ` (${testPercentDifference.toFixed(1)}% ${testTotalDifference >= 0 ? 'above' : 'below'} the reported total).`}
            {' '}One held-out year cannot show whether this difference will happen again.
          </p>
          <div className="results-grid">
            <article className="result-card">
              <p>Model expected</p>
              <strong>{formatCount(expectedTestYearTotal)}</strong>
              <span>cases in 2025</span>
            </article>
            <article className="result-card">
              <p>Reported</p>
              <strong>{formatCount(observedTestYearTotal)}</strong>
              <span>cases in the test set</span>
            </article>
            <article className="result-card result-card-score">
              <p>Model score</p>
              <strong>{testScore.toFixed(2)}</strong>
              <span>log₁₀ likelihood · higher is better</span>
            </article>
          </div>
          <div className="table-wrap">
            <table>
              <caption>Monthly expectations and held-out reports</caption>
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col">Expected cases (λ)</th>
                  <th scope="col">2025 reported cases</th>
                </tr>
              </thead>
              <tbody>
                {forecast.map(row => (
                  <tr key={row.month}>
                    <th scope="row">{row.name}</th>
                    <td>{formatCount(row.expected)}</td>
                    <td>{row.observed === undefined ? 'Not available' : formatCount(row.observed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="section-note">
            This simple model and one test year are not enough for a reliable public-health forecast. It does not assess deaths or individual outcomes.
          </p>
        </section>

        <aside className="caution-panel" aria-labelledby="caution-title">
          <h2 id="caution-title">Keep the results in context</h2>
          <ul>
            <li>These historical totals cannot tell you whether you have dengue or predict your personal health risk. Contact a qualified health professional for medical guidance.</li>
            <li>Health teams should use current official surveillance and local protocols for operational decisions.</li>
            <li>The app is an offline classroom project; it does not update live or account for weather, population, prevention, or reporting changes.</li>
          </ul>
        </aside>

        <footer className="site-footer">
          <p>
            <strong>Data:</strong> 72 monthly records, January 2020–December 2025, from “Monthly Division-Level Dengue
            Cases &amp; Mortality with Climate and Environmental Indicators in Bangladesh (2020–2025),” version 2.{' '}
            <a href="https://data.mendeley.com/datasets/cgwjshkx5k/2">Dataset page</a>. License: CC BY 4.0.
          </p>
          <p>Data are bundled with the app; the website makes no live data requests. Deaths are shown as historical counts only.</p>
          <p>
            <a className="repository-link" href={repositoryUrl} aria-label="Open the project repository on GitHub">
              <FaGithub aria-hidden="true" size={20} />
              <span>Project repository on GitHub</span>
            </a>
          </p>
          <p className="footer-note">Classroom exploration only—not an official public-health forecast or medical advice.</p>
        </footer>
      </main>
    </div>
  );
}
