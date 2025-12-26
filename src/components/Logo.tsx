import Image from "next/image";

export default function Logo() {
  return (
    <div className="logo">
      <Image
        src="/logo.png"
        alt="Generate Invoice Logo"
        width={180}
        height={50}
      />
    </div>
  );
}
