// The estimator is pre-launch: reachable by direct link, hidden from navigation
// and search engines until pricing is validated for every category.
export const metadata = { robots: { index: false, follow: false } };

export default function EstimateLayout({ children }) {
  return children;
}
