/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
    theme: {
        extend: {
            colors: {
                professor: '#6366F1', // Indigo 500
                'professor-bg': '#EEF2FF', // Indigo 50
                student: '#0EA5E9', // Sky 500
                'student-bg': '#F0F9FF', // Sky 50
            }
        },
    },
    plugins: [],
}
