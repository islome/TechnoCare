import notFoundImage from "../assets/template_13.png";

function NotFoundPage() {
  const handleBack = () => {
    window.history.back(-1);
  };
  return (
    <div>
      <img
        src={notFoundImage}
        alt="404"
        style={{
          width: "100%",
          height: "90vh",
          position: "fixed",
          top: "0",
          left: "0",
          zIndex: "0",
        }}
      />
      <button
        style={{
          zIndex: "100",
          position: "absolute",
          margin: "40% 30% 0 45%",
          padding: "1rem 2rem",
          fontWeight: "700",
        }}
        onClick={handleBack}
      >
        Go Back
      </button>
    </div>
  );
}

export default NotFoundPage;
