import "../App.css";

function Login() {
  const handleLogin = () => {
    window.location.href = "/auth/login";
  };

  return (
    <>
      <h1>Login Sayfamız</h1>
      <div className="card">
        <button onClick={handleLogin} aria-label="login">
          Login
        </button>
      </div>
    </>
  );
}

export default Login;
