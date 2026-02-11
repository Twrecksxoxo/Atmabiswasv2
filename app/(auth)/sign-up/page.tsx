import AuthForm from '@/components/AuthForm'

const SignUp = async () => {
  return (
    <section className="auth-page">
      <AuthForm type="sign-up" />
    </section>
  )
}

export default SignUp