type LogoProps = { className?: string };
// Exact kit wordmark symbol: define #sinlogo in the shared sprite component.
export default function Logo({ className = '' }: LogoProps) {
  return <svg className={className} viewBox="0 0 120 124" role="img" aria-label="Sinopia"><use href="#sinlogo" /></svg>;
}
