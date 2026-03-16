import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DailyMedicineChecklist from "./DailyMedicineChecklist";
import useTranslation from "../hooks/useTranslation";

function Home() {
	const navigate = useNavigate();
	const [user, setUser] = useState(null);
	const { t, language } = useTranslation();

	useEffect(() => {
		// Check if user is logged in
		const token = localStorage.getItem("token");
		const userData = localStorage.getItem("user");

		if (!token) {
			// Redirect to signin if not logged in
			navigate("/signin");
		} else {
			setUser(JSON.parse(userData));
		}
	}, [navigate]);

	// Get current date for display with localization
	const today = new Date();
	const getLocalizedDate = () => {
		const localeMap = {
			en: "en-US",
			hi: "hi-IN",
			te: "te-IN",
			ta: "ta-IN",
			kn: "kn-IN",
			ml: "ml-IN",
			es: "es-ES",
			fr: "fr-FR",
		};
		const dateOptions = {
			weekday: "long",
			year: "numeric",
			month: "long",
			day: "numeric",
		};
		return today.toLocaleDateString(localeMap[language] || "en-US", dateOptions);
	};

	// Get greeting based on time with translation
	const getGreeting = () => {
		const hour = new Date().getHours();
		if (hour < 12) return t("Good Morning");
		if (hour < 17) return t("Good Afternoon");
		return t("Good Evening");
	};

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="max-w-4xl mx-auto">
				{/* Welcome Header */}
				<div className="mb-8">
					<h1 className="text-3xl font-bold text-gray-800">
						{getGreeting()}, {user?.name?.split(" ")[0] || t("there")}! 👋
					</h1>
					<p className="text-gray-500 mt-1">{getLocalizedDate()}</p>
				</div>

				{/* Daily Medicine Checklist */}
				<div className="mb-8">
					<DailyMedicineChecklist />
				</div>
			</div>
		</div>
	);
}

export default Home;