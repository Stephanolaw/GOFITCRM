export function ProductPhoto({ photo, size = 100 }: { photo: string | null; size?: number }) {
  if (photo) {
    return (
      <div
        className="w-full rounded-[10px] bg-center bg-cover"
        style={{ height: size, backgroundImage: `url(${photo})` }}
      />
    );
  }
  return (
    <div
      className="w-full rounded-[10px]"
      style={{
        height: size,
        backgroundImage:
          "repeating-linear-gradient(45deg, #f0f0ee, #f0f0ee 12px, #e8e8e4 12px, #e8e8e4 24px)",
      }}
    />
  );
}
