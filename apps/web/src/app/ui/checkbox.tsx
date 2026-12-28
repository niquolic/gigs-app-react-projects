type CheckboxProps = { label: string; checked: boolean; disabled?: boolean; onCheckedChange: (checked: boolean) => void };

export default function Checkbox({ label, checked, disabled, onCheckedChange }: CheckboxProps) {
  return (
    <label className={`flex min-h-11 items-center gap-3 font-bold leading-snug ${disabled ? "opacity-60" : "cursor-pointer"}`}>
      <input className="size-6 shrink-0" type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onCheckedChange(event.target.checked)} />
      {label}
    </label>
  );
}
