import tysonLogoUrl from "@assets/TFlogo_One Color Red_RGB_1756350908804.png";

export function TysonLogo({ className }: { className?: string }) {
  return (
    <img 
      src={tysonLogoUrl} 
      alt="Tyson Foods" 
      className={className}
    />
  );
}
