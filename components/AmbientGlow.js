export default function AmbientGlow() {
  return (
    <>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-leaf-500/8 rounded-full blur-3xl pointer-events-none" />
    </>
  );
}
