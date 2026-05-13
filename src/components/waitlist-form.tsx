import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { mutate } from "swr";

const WAITLIST_API_URL = "/api/waitlist/";

export function WaitlistForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setErrors({});
    setError("");
    const formData = new FormData(event.target);
    const objectFromForm = Object.fromEntries(formData);
    const jsonData = JSON.stringify(objectFromForm);
    const requestOptions = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: jsonData,
    };
    const response = await fetch(WAITLIST_API_URL, requestOptions);
    if (response.status == 201 || response.status == 200) {
      setMessage("Thank you for joining");
      mutate("/api/waitlist");
    } else {
      const data = await response.json();
      setErrors(data);
      if (!data.email) {
        setError("There was an error with your request. Please try again");
      }
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            {message && (
              <div className="rounded-md bg-accent p-3 font-semibold text-sm">
                {message}
              </div>
            )}
            {error && (
              <div className="rounded-md text-white bg-detructive p-3 font-semibold text-sm">
                {error}
              </div>
            )}
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Your email</FieldLabel>
                <div
                  className={
                    errors?.email &&
                    "rounded-lg border space-y-4 border-destructive"
                  }
                >
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="email"
                    required
                  />
                  {errors?.email && (
                    <div className="p-1 text-sm bg-destructive text-center text-white">
                      {errors.email.map(({ message }, idx) => {
                        return message && <p key={`err-${idx}`}>{message}</p>;
                      })}
                    </div>
                  )}
                </div>
              </Field>
              <Field>
                <Button type="submit">Join Waitlist</Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  );
}
