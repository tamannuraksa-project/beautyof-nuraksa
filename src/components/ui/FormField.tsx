import * as React from 'react';

interface BaseFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
}

interface InputFieldProps
  extends BaseFieldProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {}

export function InputField({
  id,
  label,
  hint,
  error,
  required,
  className = '',
  ...props
}: InputFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="font-label text-label-lg text-deep-navy">
        {label}
        {required && (
          <span className="text-error ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={[
          'w-full min-h-[44px] rounded-lg border bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-deep-navy transition-colors',
          error
            ? 'border-error focus:border-error'
            : 'border-light-outline-variant focus:border-forest-green',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="font-body text-label-sm text-text-gray">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="font-body text-label-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

interface TextareaFieldProps
  extends BaseFieldProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {}

export function TextareaField({
  id,
  label,
  hint,
  error,
  required,
  className = '',
  rows = 3,
  ...props
}: TextareaFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="font-label text-label-lg text-deep-navy">
        {label}
        {required && (
          <span className="text-error ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={[
          'w-full rounded-lg border bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-deep-navy transition-colors',
          error
            ? 'border-error focus:border-error'
            : 'border-light-outline-variant focus:border-forest-green',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="font-body text-label-sm text-text-gray">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="font-body text-label-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
