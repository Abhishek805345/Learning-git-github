export const validateAuthForm = ({ name, email, password }, isRegister) => {
  const errors = {};

  if (isRegister && !String(name || "").trim()) {
    errors.name = "Name is required";
  }

  if (!String(email || "").trim()) {
    errors.email = "Email is required";
  } else if (!/\S+@\S+\.\S+/.test(email)) {
    errors.email = "Enter a valid email";
  }

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }

  return errors;
};

export const validateExpenseForm = ({ amount, category, date }) => {
  const errors = {};

  if (!amount) {
    errors.amount = "Amount is required";
  } else if (Number(amount) <= 0 || Number.isNaN(Number(amount))) {
    errors.amount = "Enter a valid amount";
  }

  if (!String(category || "").trim()) {
    errors.category = "Category is required";
  }

  if (!String(date || "").trim() || Number.isNaN(new Date(date).getTime())) {
    errors.date = "Enter a valid date";
  }

  return errors;
};
