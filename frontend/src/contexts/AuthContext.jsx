
export const registerUser = async (formData) => {
  const formDataToSend = new FormData();
  Object.keys(formData).forEach((key) => {
    if (formData[key]) {
      formDataToSend.append(key, formData[key]);
    }
  });

  const response = await fetch("http://localhost:4000/register", {
    method: "POST",
    body: formDataToSend,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Registration failed");
  }

  return response.json();
};
