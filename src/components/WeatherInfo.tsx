import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Cloud, CloudRain, Sun, Wind, Droplets } from 'lucide-react';
import { Badge } from './ui/badge';

interface ExamRound {
  round: string;
  registrationStart: string;
  registrationEnd: string;
  examDate: string;
  resultDate: string;
  fee: number;
  locations: Array<{
    name: string;
    lat: number;
    lon: number;
    address: string;
  }>;
}

interface WeatherInfoProps {
  rounds: ExamRound[];
}

interface WeatherData {
  date: string;
  round: string;
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
}

export function WeatherInfo({ rounds }: WeatherInfoProps) {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock weather API call
    // In production, you would call an actual weather API like OpenWeatherMap
    const fetchWeather = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Mock weather data based on exam dates
      const mockWeather: WeatherData[] = rounds.map(round => {
        const examDate = new Date(round.examDate);
        const month = examDate.getMonth();
        
        // Generate realistic mock data based on season
        let condition = '맑음';
        let temp = 15;
        
        if (month >= 11 || month <= 2) {
          // Winter
          temp = Math.floor(Math.random() * 10) - 2;
          condition = Math.random() > 0.7 ? '눈' : '맑음';
        } else if (month >= 3 && month <= 5) {
          // Spring
          temp = Math.floor(Math.random() * 10) + 12;
          condition = Math.random() > 0.7 ? '흐림' : '맑음';
        } else if (month >= 6 && month <= 8) {
          // Summer
          temp = Math.floor(Math.random() * 8) + 25;
          condition = Math.random() > 0.6 ? '비' : '맑음';
        } else {
          // Fall
          temp = Math.floor(Math.random() * 10) + 10;
          condition = Math.random() > 0.8 ? '비' : '맑음';
        }

        return {
          date: round.examDate,
          round: round.round,
          temp,
          condition,
          humidity: Math.floor(Math.random() * 30) + 50,
          windSpeed: Math.floor(Math.random() * 5) + 2,
        };
      });

      setWeatherData(mockWeather);
      setLoading(false);
    };

    fetchWeather();
  }, [rounds]);

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case '맑음':
        return <Sun className="w-8 h-8 text-yellow-500" />;
      case '비':
      case '눈':
        return <CloudRain className="w-8 h-8 text-blue-500" />;
      case '흐림':
        return <Cloud className="w-8 h-8 text-gray-500" />;
      default:
        return <Cloud className="w-8 h-8 text-gray-500" />;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ko-KR', { 
      year: 'numeric',
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>시험일 날씨 예보</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">날씨 정보를 불러오는 중...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>시험일 날씨 예보</CardTitle>
        <div className="text-sm text-gray-500">
          * 모의 데이터입니다. 실제 시험일에는 기상청 정보를 확인하세요.
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {weatherData.map((weather, index) => (
            <div 
              key={index} 
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <Badge className="bg-blue-500 mb-2">{weather.round}</Badge>
                  <div className="text-sm text-gray-600">{formatDate(weather.date)}</div>
                </div>
                {getWeatherIcon(weather.condition)}
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div className="text-center p-2 bg-orange-50 rounded">
                  <div className="text-xs text-gray-600 mb-1">기온</div>
                  <div className="text-orange-700">{weather.temp}°C</div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded">
                  <div className="text-xs text-gray-600 mb-1">날씨</div>
                  <div className="text-blue-700">{weather.condition}</div>
                </div>
                <div className="text-center p-2 bg-cyan-50 rounded">
                  <Droplets className="w-4 h-4 mx-auto mb-1 text-cyan-600" />
                  <div className="text-xs text-cyan-700">{weather.humidity}%</div>
                </div>
                <div className="text-center p-2 bg-green-50 rounded">
                  <Wind className="w-4 h-4 mx-auto mb-1 text-green-600" />
                  <div className="text-xs text-green-700">{weather.windSpeed}m/s</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
