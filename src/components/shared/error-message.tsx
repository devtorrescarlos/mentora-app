type ErrorMessageProps = {
  label: string;
};

export default function ErrorMessage({ label }: ErrorMessageProps) {
  return (
    <p className="text-sm text-destructive" role="alert">
      {label}
    </p>
  );
}
