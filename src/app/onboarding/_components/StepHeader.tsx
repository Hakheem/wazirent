interface StepHeaderProps {
  title: string;
  subtitle: string;
}

export function StepHeader({ title, subtitle }: StepHeaderProps) {
  return (
    <div className="mb-8">
      <h1 className="font-serif text-[28px] font-light text-[#F0EDE6] mb-1 leading-tight">{title}</h1>
      <p className="font-sans text-[13px] text-[#5A5750]">{subtitle}</p>
    </div>
  );
}

