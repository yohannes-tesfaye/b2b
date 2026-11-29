import SignUpForm from "@/components/Auth/SignUpForm";
import AuthSplitLayout from "@/components/Auth/AuthSplitLayout";

function SignUpPage() {
  return (
    <AuthSplitLayout mode="sign-up">
      <SignUpForm />
    </AuthSplitLayout>
  );
}

export default SignUpPage;