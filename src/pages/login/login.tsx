import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import hero from "../../assets/hero.png";

import { loginSchema, type LoginFormData } from "./login.schema";
import { loginUser } from "../../api/auth.api";
import { useAuthStore } from "../../store/authStore";

export default function Login() {
  const navigate = useNavigate();

  const login = useAuthStore(
    (state) => state.login
  );

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (
    data: LoginFormData
  ) => {
    try {
      const response =
        await loginUser(
          data.userId,
          data.password
        );

      login(
        response.data.token,
        response.data.user
      );

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Login failed");
    }
  };

  return (
    <main className="grid min-h-screen grid-cols-1 bg-slate-100 lg:grid-cols-2">
      <section className="hidden items-center justify-center px-12 lg:flex">
        <img
          src={hero}
          alt=""
          className="max-h-[520px] w-full max-w-xl object-contain"
        />
      </section>

      <section className="flex items-center justify-center p-4 sm:p-8">
        <Card className="min-h-[min(90vh,760px)] w-full max-w-3xl border-blue-200 p-8 sm:p-16 lg:p-24">
          <div className="mb-12">
            <p className="mb-10 text-4xl font-black text-blue-600">PrepRoute</p>
            <h1 className="text-2xl font-semibold text-slate-800">Login</h1>
            <p className="mt-6 text-base text-slate-500">
              Use your company provided Login credentials
            </p>
          </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-8"
        >
          <div>
            <label className="mb-3 block text-lg font-semibold text-slate-700">
              User ID
            </label>

            <Input
              placeholder="Enter User ID"
              className="h-14 text-base"
              {...register("userId")}
            />

            {errors.userId && (
              <p className="text-red-500">
                {
                  errors.userId
                    .message
                }
              </p>
            )}
          </div>

          <div>
            <label className="mb-3 block text-lg font-semibold text-slate-700">
              Password
            </label>

            <Input
              type="password"
              placeholder="Enter Password"
              className="h-14 text-base"
              {...register(
                "password"
              )}
            />

            {errors.password && (
              <p className="text-red-500">
                {
                  errors.password
                    .message
                }
              </p>
            )}
          </div>

          <button
            type="button"
            className="text-left text-blue-600"
          >
            Forgot password?
          </button>

          <Button
            type="submit"
            className="h-14 w-full bg-blue-500 text-lg text-white hover:bg-blue-600"
          >
            {isSubmitting
              ? "Logging in..."
              : "Login"}
          </Button>
        </form>
        </Card>
      </section>
    </main>
  );
}
