import Image from 'next/image';

export function Brand() {
  return (
    <span className="brand">
      <Image src="/logo/logo-kandhan.webp" alt="Kandhan Manufacturing" width={112} height={88} className="brand-logo" unoptimized />
    </span>
  );
}
