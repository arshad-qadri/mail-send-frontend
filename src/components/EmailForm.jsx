import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoSend } from "react-icons/io5";
import { FiX } from "react-icons/fi";
import DraftEditor from "./DraftEditor";
import { toast } from "react-toastify";
import { baseUrl } from "../../variable";

const EmailForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    to: "",
    subject: "Application for Frontend Developer Position - Arshad Qadri",
    text: `Dear Hiring Manager,<br><br>
           I hope you're doing well. My name is Arshad Qadri, and I am interested in applying for the Frontend Developer / React Developer / Next.js Developer position. With 5 years of relevant experience in frontend technologies like React, Next.js, and some experience in Node.js for building APIs, I am confident in my ability to contribute effectively to your team.<br><br>
           I am an immediate joiner and passionate about building efficient, user-friendly web applications. I would love the opportunity to be a part of your team. Please find my resume attached for further details.<br><br>
           Looking forward to your response.<br>
           Best Regards,<br>
           Arshad Qadri<br>
           Contact: 8007330423<br>
           Email: arshadqadri321@gmail.com
           `,
    resume: null,
  });
  const [recipients, setRecipients] = useState([]);
  const [recipientInput, setRecipientInput] = useState("");
  const [recipientError, setRecipientError] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const addRecipientText = (value) => {
    const values = value
      .split(/[,;\s]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    if (!values.length) return;

    const invalidEmail = values.find((email) => !isValidEmail(email));
    if (invalidEmail) {
      setRecipientError(`${invalidEmail} is not a valid email address.`);
    } else {
      setRecipientError("");
    }

    setRecipients((currentRecipients) => [
      ...currentRecipients,
      ...values.filter(
        (email) =>
          isValidEmail(email) && !currentRecipients.includes(email)
      ),
    ]);
    setRecipientInput("");
  };

  const removeRecipient = (emailToRemove) => {
    setRecipients((currentRecipients) =>
      currentRecipients.filter((email) => email !== emailToRemove)
    );
  };

  const handleChange = (e) => {
    if (e.target.name === "resume") {
      setFormData({ ...formData, resume: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const pendingRecipients = recipientInput
      .split(/[,;\s]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    const recipientList = [
      ...new Set([...recipients, ...pendingRecipients]),
    ];

    if (!recipientList.length) {
      setRecipientError("Add at least one recipient email.");
      return;
    }

    const invalidEmail = recipientList.find((email) => !isValidEmail(email));
    if (invalidEmail) {
      setRecipientError(`${invalidEmail} is not a valid email address.`);
      return;
    }

    setLoading(true);

    const data = new FormData();
    data.append("to", recipientList.join(","));
    data.append("subject", formData.subject);
    data.append("text", formData.text);
    data.append("resume", formData.resume);

    try {
      const res = await fetch(`${baseUrl}/api/email/send-email`, {
        method: "POST",
        body: data,
        headers: {
          authorization: "Bearer " + localStorage.getItem("token"),
        },
      });

      const result = await res.json();
      if (res.ok) {
        toast.success(result.message || "Emails sent successfully!");
        if (result.failedCount) {
          toast.warning(`${result.failedCount} email${result.failedCount === 1 ? "" : "s"} failed.`);
        }
        setFormData({ ...formData, to: "" });
        setRecipients([]);
        setRecipientInput("");
        setRecipientError("");
        setTimeout(() => navigate("/dashboard"), 1000);
      } else {
        toast.error(`Failed: ${result.message}`);
      }
    } catch (err) {
      console.log("error===", err);

      toast.error("Error sending email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 ">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-[1200px]">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
            <div>
              <label
                htmlFor="recipients"
                className="block mb-1 font-medium text-gray-700"
              >
                Recipient Emails
              </label>
              <div
                className="flex min-h-[50px] w-full flex-wrap items-center gap-2 rounded-lg border border-gray-300 p-2 focus-within:border-gray-300"
                onClick={() => document.getElementById("recipient-input")?.focus()}
              >
                {recipients.map((email) => (
                  <span
                    key={email}
                    className="inline-flex max-w-full items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700"
                  >
                    <span className="truncate">{email}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${email}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        removeRecipient(email);
                      }}
                      className="cursor-pointer rounded-full p-0.5 text-blue-500 hover:bg-blue-100 hover:text-blue-800"
                    >
                      <FiX size={15} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  id="recipient-input"
                  value={recipientInput}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (/[,;\s]/.test(value)) {
                      addRecipientText(value);
                    } else {
                      setRecipientInput(value);
                      setRecipientError("");
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === ",") {
                      event.preventDefault();
                      addRecipientText(recipientInput);
                    }
                    if (
                      event.key === "Backspace" &&
                      !recipientInput &&
                      recipients.length
                    ) {
                      removeRecipient(recipients[recipients.length - 1]);
                    }
                  }}
                  onBlur={() => addRecipientText(recipientInput)}
                  placeholder={recipients.length ? "Add another email" : "Enter recipient email"}
                  className="min-w-[180px] flex-1 border-0 px-1 py-1 focus:border-0 focus:outline-none focus:ring-0"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Press Enter, comma, or Tab after each email.
              </p>
              {recipientError && (
                <p className="mt-1 text-xs text-red-600">{recipientError}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="subject"
                className="block mb-1 font-medium text-gray-700"
              >
                Subject
              </label>
              <input
                type="text"
                name="subject"
                placeholder="Subject"
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3"
                value={formData.subject}
                id="subject"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="message"
              className="block mb-1 font-medium text-gray-700"
            >
              Message
            </label>
            <DraftEditor
              value={formData.text}
              onChange={(htmlContent) =>
                setFormData({ ...formData, text: htmlContent })
              }
            />
          </div>

          <div>
            <label
              htmlFor="resume"
              className="block mb-1 font-medium text-gray-700"
            >
              Upload Resume (PDF)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="w-full">
                <div className="relative border border-gray-300 rounded-lg overflow-hidden bg-gray-50 hover:bg-gray-100 transition">
                  <input
                    type="file"
                    name="resume"
                    accept="application/pdf"
                    onChange={handleChange}
                    required
                    id="resume"
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                  />
                  <div className="flex items-center justify-between p-3">
                    <span className="text-gray-600 truncate">
                      {formData.resume
                        ? formData.resume.name
                        : "Choose a PDF file..."}
                    </span>
                    <span className="text-blue-600 font-medium">Browse</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end items-center">
                <button
                  type="submit"
                  disabled={loading}
                  className={`cursor-pointer md:min-w-[100px] min-w-full md:w-max w-full mt-6 md:mt-0 flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition ${
                    loading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {loading && (
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                  )}
                  <IoSend />
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmailForm;
