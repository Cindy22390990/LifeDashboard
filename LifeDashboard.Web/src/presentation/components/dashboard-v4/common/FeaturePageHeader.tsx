import './FeaturePages.css';

interface FeaturePageHeaderProps {
  title: string;
  description: string;
}

export function FeaturePageHeader({
  title,
  description,
}: FeaturePageHeaderProps) {
  return (
    <header className="v4-feature-header">
      <div className="v4-feature-header__title">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </header>
  );
}
