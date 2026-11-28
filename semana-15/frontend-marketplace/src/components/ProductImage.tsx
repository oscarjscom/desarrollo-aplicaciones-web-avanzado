import Image from 'next/image';

// La imagen puede venir de cualquier dominio https que escriba el administrador,
// por eso se muestra sin el optimizador de Next (unoptimized).
export default function ProductImage({ src, alt, className = '' }: { src?: string | null; alt: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-gray-200 ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill unoptimized className="object-cover" />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-xs text-gray-500">Sin imagen</span>
      )}
    </div>
  );
}
