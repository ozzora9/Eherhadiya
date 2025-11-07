import { useState } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Cloud,
  Droplets,
  Wind,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Calendar } from "../components/ui/calendar";
import { Certification } from "../utils/certificationParser";
import {
  formatDate,
  getDaysUntil,
  getWeatherEmoji,
} from "../utils/dateUtils";

interface WeatherProps {
  certifications: Certification[];
}

interface ExamDateInfo {
  cert: Certification;
  round: string;
  date: Date;
  dateStr: string;
  type: "written" | "practical";
}

export function Weather({ certifications }: WeatherProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date()
  );

  // Get all exam dates
  const examDates: ExamDateInfo[] = certifications.flatMap((cert) =>
    cert.exams.flatMap((exam) => {
      const dates: ExamDateInfo[] = [];

      if (exam.writtenExam && exam.writtenExam !== "상시") {
        dates.push({
          cert,
          round: exam.round,
          date: new Date(exam.writtenExam),
          dateStr: exam.writtenExam,
          type: "written",
        });
      }

      if (exam.practicalExam && exam.practicalExam !== "상시") {
        dates.push({
          cert,
          round: exam.round,
          date: new Date(exam.practicalExam),
          dateStr: exam.practicalExam,
          type: "practical",
        });
      }

      return dates;
    })
  );

  // Get exams for selected date
  const selectedDateStr = selectedDate?.toISOString().split("T")[0];
  const examsOnSelectedDate = examDates.filter(
    (exam) => exam.dateStr === selectedDateStr
  );

  // Mock weather data
  const getMockWeather = (dateStr: string) => {
    const date = new Date(dateStr);
    const month = date.getMonth();
    const day = date.getDate();

    const seed = month * 100 + day;

    let condition = "맑음";
    let temp = 20;

    if (month >= 11 || month <= 2) {
      // Winter
      temp = Math.floor((seed % 10) - 2);
      condition = seed % 5 === 0 ? "눈" : "맑음";
    } else if (month >= 3 && month <= 5) {
      // Spring
      temp = Math.floor((seed % 10) + 12);
      condition = seed % 4 === 0 ? "흐림" : "맑음";
    } else if (month >= 6 && month <= 8) {
      // Summer
      temp = Math.floor((seed % 8) + 25);
      condition = seed % 3 === 0 ? "비" : "맑음";
    } else {
      // Fall
      temp = Math.floor((seed % 10) + 10);
      condition = seed % 5 === 0 ? "비" : "맑음";
    }

    return {
      temp,
      condition,
      humidity: 50 + (seed % 30),
      windSpeed: 2 + (seed % 5),
      rainChance: seed % 3 === 0 ? 60 : 10,
    };
  };

  // Get dates that have exams
  const examDateObjects = examDates.map((e) => e.date);

  // Upcoming exams
  const upcomingExams = examDates
    .filter((exam) => getDaysUntil(exam.dateStr) >= 0)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 10);

  const getCategoryEmoji = (category: string) => {
    if (category.includes("IT") || category.includes("컴퓨터"))
      return "💻";
    if (category.includes("어학")) return "📚";
    if (category.includes("부동산")) return "🏢";
    if (category.includes("교통")) return "🚗";
    if (category.includes("역사")) return "📜";
    return "📋";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link to="/">
            <Button variant="ghost" className="mb-4 gap-2">
              <ArrowLeft className="w-4 h-4" />
              뒤로 가기
            </Button>
          </Link>

          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-[24px] p-8 shadow-card-hover text-white">
            <div className="flex items-start gap-4">
              <div className="p-4 bg-white/20 rounded-xl">
                <Cloud className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-white mb-2">시험일 날씨 정보</h1>
                <p className="text-cyan-100 text-lg">
                  시험 당일 날씨를 미리 확인하고 준비하세요
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Calendar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="rounded-card-lg shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-primary" />
                  시험 일정 달력
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-xl border-2"
                  modifiers={{
                    exam: examDateObjects,
                  }}
                  modifiersStyles={{
                    exam: {
                      backgroundColor: "#4A90E2",
                      color: "white",
                      fontWeight: "bold",
                      borderRadius: "8px",
                    },
                  }}
                />

                <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                  <div className="flex items-center gap-2 text-sm text-gray-700 mb-2">
                    <div className="w-4 h-4 bg-primary rounded"></div>
                    <span>시험일</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    파란색으로 표시된 날짜는 자격증 시험이 있는
                    날입니다
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Selected Date Weather */}
            {selectedDate && examsOnSelectedDate.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                <Card className="rounded-card-lg shadow-card border-2 border-primary">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Cloud className="w-5 h-5 text-primary" />
                      {formatDate(selectedDateStr || "")} 날씨
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const weather = getMockWeather(
                        selectedDateStr || ""
                      );
                      return (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
                            <div>
                              <div className="text-sm text-gray-600 mb-1">
                                날씨
                              </div>
                              <div className="text-2xl text-gray-900">
                                {weather.condition}
                              </div>
                            </div>
                            <div className="text-6xl">
                              {getWeatherEmoji(weather.condition)}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-4 bg-orange-50 rounded-xl">
                              <div className="text-xs text-gray-600 mb-1">
                                기온
                              </div>
                              <div className="text-2xl text-orange-600">
                                {weather.temp}°C
                              </div>
                            </div>
                            <div className="p-4 bg-blue-50 rounded-xl">
                              <div className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                                <Droplets className="w-3 h-3" />
                                강수확률
                              </div>
                              <div className="text-2xl text-blue-600">
                                {weather.rainChance}%
                              </div>
                            </div>
                            <div className="p-4 bg-cyan-50 rounded-xl">
                              <div className="text-xs text-gray-600 mb-1">
                                습도
                              </div>
                              <div className="text-2xl text-cyan-600">
                                {weather.humidity}%
                              </div>
                            </div>
                            <div className="p-4 bg-green-50 rounded-xl">
                              <div className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                                <Wind className="w-3 h-3" />
                                풍속
                              </div>
                              <div className="text-2xl text-green-600">
                                {weather.windSpeed}m/s
                              </div>
                            </div>
                          </div>

                          <div className="text-xs text-gray-500 p-3 bg-gray-50 rounded-lg">
                            💡 이 날 시험이 있습니다:{" "}
                            {examsOnSelectedDate
                              .map((e) => e.cert.name)
                              .join(", ")}
                          </div>
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>

          {/* Upcoming Exams List */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="rounded-card-lg shadow-card h-full">
              <CardHeader>
                <CardTitle>다가오는 시험 날씨</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2">
                  {upcomingExams.map((exam, index) => {
                    const weather = getMockWeather(exam.dateStr);
                    const daysUntil = getDaysUntil(exam.dateStr);

                    return (
                      <motion.div
                        key={`${exam.cert.id}-${exam.round}-${exam.type}-${index}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setSelectedDate(exam.date)}
                        className="border-2 rounded-card p-4 hover:border-primary hover:shadow-card-hover transition-all cursor-pointer"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <span className="text-3xl">
                              {getCategoryEmoji(exam.cert.category)}
                            </span>
                            <div>
                              <div className="text-gray-900 mb-1">
                                {exam.cert.name}
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">
                                  {exam.round}
                                </Badge>
                                <Badge
                                  className={
                                    exam.type === "written"
                                      ? "bg-primary"
                                      : "bg-warning"
                                  }
                                >
                                  {exam.type === "written"
                                    ? "필기"
                                    : "실기"}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          {daysUntil >= 0 && (
                            <Badge
                              className={`
                                ${
                                  daysUntil <= 7
                                    ? "bg-danger text-white"
                                    : daysUntil <= 30
                                    ? "bg-warning text-gray-900"
                                    : "bg-success text-white"
                                }
                              `}
                            >
                              D-{daysUntil}
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
                          <div>
                            <div className="text-sm text-gray-600 mb-1">
                              {formatDate(exam.dateStr)}
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <span className="flex items-center gap-1">
                                <span className="text-2xl">
                                  {getWeatherEmoji(weather.condition)}
                                </span>
                                <span className="text-gray-700">
                                  {weather.condition}
                                </span>
                              </span>
                              <span className="text-orange-600">
                                {weather.temp}°C
                              </span>
                              <span className="text-blue-600">
                                비 {weather.rainChance}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {upcomingExams.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Cloud className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <div>예정된 시험이 없습니다</div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Info Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <Card className="rounded-card-lg shadow-card border-2 border-blue-200 bg-blue-50">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Cloud className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-gray-900 mb-2">
                    날씨 정보 안내
                  </h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      • 현재 표시된 날씨는 시뮬레이션 데이터입니다
                    </p>
                    <p>
                      • 실제 시험 당일에는 기상청 또는 날씨 앱을 통해
                      정확한 날씨를 확인하세요
                    </p>
                    <p>
                      • 실제 서비스에서는 OpenWeatherMap, 기상청 API
                      등을 연동하여 실시간 날씨를 제공합니다
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
