// Campo de formulario con su etiqueta y el error debajo.
type Props = React.InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; error?: string };

export const CLASE_CAMPO =
  'w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 aria-invalid:border-red-500';

export default function Campo({ etiqueta, error, id, ...props }: Props) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {etiqueta}
      </label>
      <input
        id={id}
        className={CLASE_CAMPO}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
