type StarsProps = {
  rating: number;
  className?: string;
};

export function Stars({ rating, className = "" }: StarsProps) {
  return (
    <span
      className={`inline-flex gap-0.5 leading-none ${className}`}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <span
          key={value}
          aria-hidden="true"
          className={value <= rating ? "text-accent" : "text-line"}
        >
          ★
        </span>
      ))}
    </span>
  );
}
