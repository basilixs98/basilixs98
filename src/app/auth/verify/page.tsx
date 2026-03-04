export default function VerifyPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-6">
      <div className="w-full max-w-sm mx-auto text-center space-y-4">
        <div className="text-5xl">📧</div>
        <h1 className="text-2xl font-bold text-zinc-900">Vérifiez votre email</h1>
        <p className="text-zinc-600">
          Un lien de connexion vous a été envoyé. Cliquez dessus pour accéder à votre espace.
        </p>
        <p className="text-sm text-zinc-400">
          Pensez à vérifier vos spams si vous ne trouvez pas l&apos;email.
        </p>
      </div>
    </div>
  );
}
