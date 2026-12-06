import logo from "../../assets/logo.png";

export default function BrandLogo({ className = "" }) {
  return (
    <img
      className={`brand-logo ${className}`}
      src={logo}
      alt="YUKTRA"
      width="64"
      height="64"
    />
  );
}
