import { useState } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bus,
  Train,
  Plane,
  MapPin,
  Navigation,
  Search,
  Cloud,
} from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Terminal } from "../utils/certificationParser";
import { getWeatherEmoji } from "../utils/dateUtils";

interface TerminalsProps {
  terminals: Terminal[];
}

interface MockWeather {
  temp: number;
  condition: string;
}

export function Terminals({ terminals }: TerminalsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTerminal, setSelectedTerminal] =
    useState<Terminal | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filteredTerminals = terminals.filter((terminal) => {
    const matchesSearch =
      terminal.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      terminal.address
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchesFilter =
      filter === "all" || terminal.type === filter;
    return matchesSearch && matchesFilter;
  });

  const terminalTypes = [
    "all",
    ...Array.from(new Set(terminals.map((t) => t.type))),
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "공항":
        return <Plane className="w-5 h-5" />;
      case "KTX/기차":
        return <Train className="w-5 h-5" />;
      default:
        return <Bus className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "공항":
        return "bg-blue-100 text-blue-700";
      case "KTX/기차":
        return "bg-success/20 text-success";
      case "고속버스":
        return "bg-purple-100 text-purple-700";
      case "시외버스":
        return "bg-warning/20 text-warning";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getMockWeather = (lat: number): MockWeather => {
    return {
      temp: Math.floor(18 + (lat % 8)),
      condition: ["맑음", "맑음", "흐림", "비"][
        Math.floor(lat * 10) % 4
      ],
    };
  };

  // Group terminals by region
  const regions = {
    "서울/경기": terminals.filter(
      (t) =>
        t.address.includes("서울") ||
        t.address.includes("경기") ||
        t.address.includes("인천")
    ),
    "부산/울산": terminals.filter(
      (t) => t.address.includes("부산") || t.address.includes("울산")
    ),
    "대구/경북": terminals.filter(
      (t) => t.address.includes("대구") || t.address.includes("경북")
    ),
    "광주/전라": terminals.filter(
      (t) =>
        t.address.includes("광주") ||
        t.address.includes("전북") ||
        t.address.includes("전남")
    ),
    "대전/충청": terminals.filter(
      (t) =>
        t.address.includes("대전") ||
        t.address.includes("충남") ||
        t.address.includes("충북")
    ),
    강원: terminals.filter((t) => t.address.includes("강원")),
    경남: terminals.filter((t) => t.address.includes("경남")),
    제주: terminals.filter((t) => t.address.includes("제주")),
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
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

          <div className="bg-gradient-to-r from-success to-blue-500 rounded-[24px] p-8 shadow-card-hover text-white">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-4 bg-white/20 rounded-xl">
                <Bus className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-white mb-2">
                  전국 교통 터미널 정보
                </h1>
                <p className="text-green-100 text-lg">
                  시험장 인근 버스터미널, KTX역, 공항 정보를
                  확인하세요
                </p>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="터미널명 또는 지역을 검색하세요..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 bg-white border-white/30"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                {terminalTypes.map((type) => (
                  <Button
                    key={type}
                    variant={
                      filter === type ? "secondary" : "outline"
                    }
                    size="sm"
                    onClick={() => setFilter(type)}
                    className={
                      filter === type
                        ? ""
                        : "bg-white/20 border-white/30 text-white hover:bg-white/30"
                    }
                  >
                    {type === "all" ? "전체" : type}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <Card className="rounded-card-lg shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-2">🚌</div>
              <div className="text-primary mb-1">전체</div>
              <div className="text-gray-900">
                {terminals.length}곳
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-card-lg shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-2">🚍</div>
              <div className="text-success mb-1">버스터미널</div>
              <div className="text-gray-900">
                {
                  terminals.filter((t) => t.type.includes("버스"))
                    .length
                }
                곳
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-card-lg shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-2">🚄</div>
              <div className="text-purple-600 mb-1">기차역</div>
              <div className="text-gray-900">
                {
                  terminals.filter((t) => t.type.includes("기차"))
                    .length
                }
                곳
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-card-lg shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-2">✈️</div>
              <div className="text-warning mb-1">공항</div>
              <div className="text-gray-900">
                {
                  terminals.filter((t) => t.type.includes("공항"))
                    .length
                }
                곳
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Terminal List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-[800px] flex flex-col rounded-card-lg shadow-card">
              <CardContent className="p-6 flex-1 overflow-hidden">
                <div className="mb-4">
                  <h2 className="text-gray-900 mb-1">
                    🚌 터미널 목록
                  </h2>
                  <p className="text-sm text-gray-500">
                    {filteredTerminals.length}개 터미널
                  </p>
                </div>

                <div className="space-y-3 overflow-y-auto h-[calc(100%-80px)] pr-2">
                  {filteredTerminals.map((terminal, index) => {
                    const weather = getMockWeather(terminal.lat);
                    return (
                      <motion.div
                        key={terminal.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        onClick={() => setSelectedTerminal(terminal)}
                        className={`
                          p-4 border-2 rounded-card cursor-pointer transition-all
                          hover:shadow-card-hover hover:border-success
                          ${
                            selectedTerminal?.id === terminal.id
                              ? "border-success bg-green-50"
                              : "border-gray-200"
                          }
                        `}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`p-2 rounded-lg ${getTypeColor(
                                terminal.type
                              )}`}
                            >
                              {getTypeIcon(terminal.type)}
                            </div>
                            <div>
                              <div className="text-gray-900 mb-1">
                                {terminal.name}
                              </div>
                              <Badge
                                className={getTypeColor(
                                  terminal.type
                                )}
                                variant="outline"
                              >
                                {terminal.type}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl">
                              {getWeatherEmoji(weather.condition)}
                            </span>
                            <span className="text-gray-600">
                              {weather.temp}°C
                            </span>
                          </div>
                        </div>

                        <div className="text-sm text-gray-600 mb-3">
                          {terminal.address}
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">
                            🚌 {terminal.routes}개 노선 운행
                          </span>
                          <a
                            href={`https://www.google.com/maps?q=${terminal.lat},${terminal.lon}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Navigation className="w-3 h-3" />
                            길찾기
                          </a>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Map Visualization */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="h-[800px] flex flex-col rounded-card-lg shadow-card">
              <CardContent className="p-6 flex-1 overflow-hidden">
                <h2 className="text-gray-900 mb-4">🗺️ 지도</h2>

                {/* Mock Map */}
                <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6 mb-4 border-2 border-gray-200 h-[400px] relative overflow-hidden">
                  <div className="absolute inset-0 opacity-10">
                    <div
                      className="absolute top-0 left-0 w-full h-full"
                      style={{
                        backgroundImage:
                          "linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)",
                        backgroundSize: "30px 30px",
                      }}
                    />
                  </div>

                  <div className="relative h-full overflow-y-auto">
                    <div className="text-center mb-4">
                      <div className="inline-block bg-white px-4 py-2 rounded-lg shadow-md">
                        <span className="text-gray-700">
                          📍 전국 터미널 분포
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {filteredTerminals
                        .slice(0, 12)
                        .map((terminal, index) => (
                          <motion.div
                            key={terminal.id}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ scale: 1.1, y: -5 }}
                            onClick={() =>
                              setSelectedTerminal(terminal)
                            }
                            className="bg-white rounded-lg p-3 shadow-card hover:shadow-card-hover cursor-pointer border-2 border-transparent hover:border-success transition-all"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <div
                                className={`p-1 rounded ${getTypeColor(
                                  terminal.type
                                )}`}
                              >
                                {getTypeIcon(terminal.type)}
                              </div>
                              <span className="text-sm text-gray-900 truncate">
                                {terminal.name}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500">
                              {terminal.type}
                            </div>
                          </motion.div>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Regional Grouping */}
                <div className="space-y-3 overflow-y-auto h-[280px] pr-2">
                  <h3 className="text-gray-900 mb-2">
                    지역별 터미널
                  </h3>
                  {Object.entries(regions).map(
                    ([region, regionTerminals]) =>
                      regionTerminals.length > 0 && (
                        <div
                          key={region}
                          className="border-2 rounded-xl p-4 border-gray-200 hover:border-primary transition-colors"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-gray-900">
                              {region}
                            </h4>
                            <Badge className="bg-primary text-white">
                              {regionTerminals.length}곳
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            {regionTerminals
                              .slice(0, 3)
                              .map((terminal) => (
                                <div
                                  key={terminal.id}
                                  className="flex items-center justify-between p-2 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors"
                                  onClick={() =>
                                    setSelectedTerminal(terminal)
                                  }
                                >
                                  <div className="flex items-center gap-2">
                                    <div
                                      className={`p-1 rounded ${getTypeColor(
                                        terminal.type
                                      )}`}
                                    >
                                      {getTypeIcon(terminal.type)}
                                    </div>
                                    <span className="text-sm">
                                      {terminal.name}
                                    </span>
                                  </div>
                                  <MapPin className="w-4 h-4 text-gray-400" />
                                </div>
                              ))}
                          </div>
                        </div>
                      )
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Selected Terminal Detail */}
        {selectedTerminal && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            <Card className="bg-gradient-to-r from-success to-blue-500 text-white rounded-[24px] shadow-card-hover">
              <CardContent className="p-8">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-white/20 rounded-xl">
                        {getTypeIcon(selectedTerminal.type)}
                      </div>
                      <div>
                        <h2 className="text-white mb-1">
                          {selectedTerminal.name}
                        </h2>
                        <Badge className="bg-white/20 border-white/30">
                          {selectedTerminal.type}
                        </Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="flex items-center gap-2 text-white/90">
                        <MapPin className="w-5 h-5" />
                        <div>
                          <div className="text-xs text-white/70">
                            주소
                          </div>
                          <div className="text-sm">
                            {selectedTerminal.address}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-white/90">
                        <span className="text-xl">
                          {getWeatherEmoji(
                            getMockWeather(selectedTerminal.lat)
                              .condition
                          )}
                        </span>
                        <div>
                          <div className="text-xs text-white/70">
                            현재 날씨
                          </div>
                          <div className="text-sm">
                            {
                              getMockWeather(selectedTerminal.lat)
                                .condition
                            }{" "}
                            {
                              getMockWeather(selectedTerminal.lat)
                                .temp
                            }
                            °C
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-white/90">
                        <Bus className="w-5 h-5" />
                        <div>
                          <div className="text-xs text-white/70">
                            운행 노선
                          </div>
                          <div className="text-sm">
                            {selectedTerminal.routes}개
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <a
                        href={`https://www.google.com/maps?q=${selectedTerminal.lat},${selectedTerminal.lon}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="secondary" className="gap-2">
                          <Navigation className="w-4 h-4" />
                          Google Maps에서 열기
                        </Button>
                      </a>
                      <Button
                        variant="outline"
                        className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                      >
                        시간표 확인
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
