interface Props {
  title: string;
  description?: string;
  tone?: "default" | "inverse";
}

export default function SectionHeading({ title, description, tone = "default" }: Props) {
  const inverse = tone === "inverse";

  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <h2 className={`heading-section${inverse ? " text-white" : ""}`}>
        {title}
      </h2>
      {description && (
        <p className={`body-copy mt-3${inverse ? " text-creme/90" : ""}`}>
          {description}
        </p>
      )}
    </div>
  );
}
