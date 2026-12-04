const FormError = ({ message }: { message?: string }) =>
  message ? (
    <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
      {message}
    </p>
  ) : null;

export default FormError;
