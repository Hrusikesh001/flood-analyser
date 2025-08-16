"use client";

import { useState, useEffect, useRef } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import jsPDF from "jspdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  MapPin,
  AlertTriangle,
  CheckCircle,
  Info,
  Loader2,
  Globe,
  Shield,
  TrendingUp,
  Image,
  Camera,
  Mountain,
  Satellite,
  Navigation,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MousePointer,
  Search,
} from "lucide-react";

interface FloodRiskData {
  riskLevel: "Low" | "Medium" | "High" | "Very High";
  description: string;
  recommendations: string[];
  elevation: number;
  distanceFromWater: number;
}



export default function FloodDetectionSystem() {
  const [inputLat, setInputLat] = useState<string>("");
  const [inputLng, setInputLng] = useState<string>("");
  const [floodRisk, setFloodRisk] = useState<FloodRiskData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisType, setAnalysisType] = useState<"coordinates" | "image">(
    "coordinates"
  );

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [searchBox, setSearchBox] = useState<google.maps.places.SearchBox | null>(null);
  const [mapType, setMapType] = useState<"terrain" | "satellite" | "street">("terrain");
  const [isResetting, setIsResetting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showRiskPopup, setShowRiskPopup] = useState(false);
  const [clickedLocation, setClickedLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [clickedRiskData, setClickedRiskData] = useState<FloodRiskData | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [mapError, setMapError] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const mapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const API_BASE_URL = "http://127.0.0.1:8000";



  // Initialize Google Maps
  useEffect(() => {
    const initMap = async () => {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      console.log("API Key check:", apiKey ? "Present" : "Missing");
      
      if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
        console.log("API Key is missing or invalid");
        setMapError(true);
        return;
      }

      try {
        console.log("Loading Google Maps...");
        const google = await new Loader({
          apiKey,
          version: "weekly",
          libraries: ["places", "drawing"],
        }).load();

        if (mapRef.current) {
          const newMap = new google.maps.Map(mapRef.current, {
            center: { lat: 40.7128, lng: -74.006 },
            zoom: 10,
            mapTypeId: google.maps.MapTypeId.TERRAIN,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
            styles: [
              {
                featureType: "water",
                elementType: "geometry",
                stylers: [{ color: "#a2daf2" }],
              },
              {
                featureType: "landscape",
                elementType: "geometry",
                stylers: [{ color: "#f5f5f2" }],
              },
            ],
          });

          setMap(newMap);
          console.log("Google Maps loaded successfully!");

          // Initialize search box with autocomplete
          if (searchInputRef.current) {
            const searchBoxInstance = new google.maps.places.SearchBox(searchInputRef.current);
            setSearchBox(searchBoxInstance);

            searchBoxInstance.addListener("places_changed", () => {
              const places = searchBoxInstance.getPlaces();
              if (places && places.length > 0) {
                const place = places[0];
                if (place.geometry && place.geometry.location) {
                  newMap.setCenter(place.geometry.location);
                  newMap.setZoom(15);
                  console.log("Search successful:", place.name);
                }
              }
            });
          }

          // Add click listener for risk analysis
          newMap.addListener("click", (event: google.maps.MapMouseEvent) => {
            if (event.latLng) {
              handleMapClick(event.latLng);
            }
          });
        }
      } catch (error) {
        console.error("Error loading Google Maps:", error);
        setMapError(true);
      }
    };
    initMap();
  }, []);

  // API calls
  const callAPI = async (endpoint: string, data: any) => {
    let fetchOptions: RequestInit = {
      method: "POST",
    };
    if (endpoint.includes("coordinates")) {
      fetchOptions.headers = { "Content-Type": "application/json" };
      fetchOptions.body = JSON.stringify(data);
    } else {
      fetchOptions.body = data;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, fetchOptions);
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    return response.json();
  };

  // Interactive Map Functions
  const updatePolygonStyle = (polygon: google.maps.Polygon, riskLevel: string) => {
    const colors = {
      "Very High": "#FF0000",
      "High": "#FF6600", 
      "Medium": "#FFCC00",
      "Low": "#00FF00"
    };

    polygon.setOptions({
      fillColor: colors[riskLevel as keyof typeof colors],
      strokeColor: colors[riskLevel as keyof typeof colors],
    });
  };

  const handleMapClick = (latLng: google.maps.LatLng) => {
    setClickedLocation({ lat: latLng.lat(), lng: latLng.lng() });
    
    // Simulate risk analysis (replace with actual API call)
    const simulatedRiskData: FloodRiskData = {
      riskLevel: getRandomRiskLevel(),
      description: getRiskDescription(latLng.lat(), latLng.lng()),
      elevation: Math.floor(Math.random() * 500) + 50,
      distanceFromWater: Math.floor(Math.random() * 2000) + 100,
      recommendations: getRecommendations(),
    };

    setClickedRiskData(simulatedRiskData);
    setShowRiskPopup(true);
  };

  const getRandomRiskLevel = (): "Low" | "Medium" | "High" | "Very High" => {
    const levels: ("Low" | "Medium" | "High" | "Very High")[] = ["Low", "Medium", "High", "Very High"];
    return levels[Math.floor(Math.random() * levels.length)];
  };

  const getRiskDescription = (lat: number, lng: number): string => {
    const descriptions = [
      "This area shows moderate flood risk due to proximity to water bodies and elevation factors.",
      "Low-lying terrain with historical flood patterns indicates elevated risk levels.",
      "Elevated position provides natural protection against most flood scenarios.",
      "Coastal proximity and storm surge vulnerability contribute to high risk assessment."
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  };

  const getRecommendations = (): string[] => {
    const allRecommendations = [
      "Consider flood insurance coverage",
      "Install flood barriers or sandbags",
      "Elevate critical infrastructure",
      "Develop emergency evacuation plan",
      "Monitor weather forecasts regularly",
      "Maintain drainage systems",
      "Store important documents in waterproof containers"
    ];
    
    const shuffled = allRecommendations.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  };

  const handleSearch = () => {
    if (!searchBox) return;
    
    console.log("Triggering search...");
    
    // Trigger the search box to get places
    const places = searchBox.getPlaces();
    if (places && places.length > 0) {
      const place = places[0];
      if (place.geometry && place.geometry.location && map) {
        map.setCenter(place.geometry.location);
        map.setZoom(15);
        console.log("Search successful:", place.name);
      }
    } else {
      console.log("No places found. Try typing in the search box first.");
    }
  };

  const exportRiskAnalysis = (riskData: FloodRiskData, location: google.maps.LatLngLiteral) => {
    setIsExporting(true);
    
    // Create PDF document
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Flood Risk Analysis Report", 20, 30);
    
    // Add timestamp
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 45);
    
    // Add location information
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Location Details", 20, 65);
    
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Latitude: ${location.lat.toFixed(6)}°`, 20, 80);
    doc.text(`Longitude: ${location.lng.toFixed(6)}°`, 20, 90);
    doc.text(`Coordinates: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`, 20, 100);
    
    // Add risk analysis
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Risk Assessment", 20, 120);
    
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Risk Level: ${riskData.riskLevel}`, 20, 135);
    
    // Add description with word wrapping
    const descriptionLines = doc.splitTextToSize(riskData.description, 170);
    doc.text("Description:", 20, 150);
    doc.text(descriptionLines, 20, 160);
    
    // Add elevation and distance information
    const yPos = 160 + (descriptionLines.length * 7) + 10;
    doc.text(`Elevation: ${riskData.elevation} meters above sea level`, 20, yPos);
    doc.text(`Distance from Water: ${riskData.distanceFromWater} meters`, 20, yPos + 10);
    
    // Add recommendations
    const recYPos = yPos + 25;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Recommendations", 20, recYPos);
    
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    riskData.recommendations.forEach((rec, index) => {
      const recLines = doc.splitTextToSize(`• ${rec}`, 170);
      doc.text(recLines, 20, recYPos + 15 + (index * 15));
    });
    
    // Add footer
    const footerY = doc.internal.pageSize.height - 20;
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text("Generated by Flood Risk Analysis System", 20, footerY);
    
    // Save the PDF
    const filename = `flood-risk-analysis-${location.lat.toFixed(4)}-${location.lng.toFixed(4)}.pdf`;
    doc.save(filename);
    
    setTimeout(() => {
      setIsExporting(false);
    }, 1000);
  };

  const changeMapType = (type: "terrain" | "satellite" | "street") => {
    if (!map) return;
    
    setMapType(type);
    const mapTypeId = type === "terrain" 
      ? google.maps.MapTypeId.TERRAIN 
      : type === "satellite" 
      ? google.maps.MapTypeId.SATELLITE 
      : google.maps.MapTypeId.ROADMAP;
    
    map.setMapTypeId(mapTypeId);
  };

  const zoomIn = () => {
    if (map) {
      map.setZoom((map.getZoom() || 10) + 1);
    }
  };

  const zoomOut = () => {
    if (map) {
      map.setZoom((map.getZoom() || 10) - 1);
    }
  };

  const resetView = () => {
    if (map) {
      setIsResetting(true);
      console.log("Resetting map view...");
      
      // Reset map position and zoom
      map.setCenter({ lat: 40.7128, lng: -74.006 });
      map.setZoom(10);
      
      // Reset map type to terrain
      map.setMapTypeId(google.maps.MapTypeId.TERRAIN);
      setMapType("terrain");
      
      // Clear search input
      if (searchInputRef.current) {
        searchInputRef.current.value = "";
      }
      
      // Add a small delay for visual feedback
      setTimeout(() => {
        setIsResetting(false);
        console.log("Map view reset complete");
      }, 500);
    }
  };



  // Analysis handlers
  const handleCoordinateSubmit = async () => {
    if (!inputLat.trim() || !inputLng.trim()) {
      setAlertMessage("Please enter both latitude and longitude");
      setShowAlert(true);
      return;
    }

    const lat = parseFloat(inputLat);
    const lng = parseFloat(inputLng);

    if (
      isNaN(lat) ||
      isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      setAlertMessage(
        "Please enter valid coordinates (Lat: -90 to 90, Lng: -180 to 180)"
      );
      setShowAlert(true);
      return;
    }

    setIsLoading(true);
    setFloodRisk(null);
    setAiAnalysis("");
    try {
      const apiResponse = await callAPI("/api/analyze/coordinates", {
        latitude: lat,
        longitude: lng,
      });
      const riskData: FloodRiskData = {
        riskLevel: apiResponse.risk_level,
        description: apiResponse.description,
        recommendations: apiResponse.recommendations,
        elevation: apiResponse.elevation,
        distanceFromWater: apiResponse.distance_from_water,
      };
      setFloodRisk(riskData);
      setAiAnalysis(apiResponse.ai_analysis || "");

      // Update map
      if (map && typeof window !== "undefined" && (window as any).google) {
        map.setCenter({ lat, lng });
        map.setZoom(15);

        // Remove all overlays (markers/circles) from previous analysis
        // Since map.data is for GeoJSON, not overlays, we need to track overlays
        // We'll use a ref to store overlays and clean them up
        if (!(map as any)._floodOverlays) {
          (map as any)._floodOverlays = [];
        }
        (map as any)._floodOverlays.forEach((overlay: any) => overlay.setMap(null));
        (map as any)._floodOverlays = [];

        const marker = new (window as any).google.maps.Marker({
          position: { lat, lng },
          map,
          title: "Selected Location",
        });
        const riskColor =
          riskData.riskLevel === "Very High"
            ? "#FF0000"
            : riskData.riskLevel === "High"
            ? "#FF6600"
            : riskData.riskLevel === "Medium"
            ? "#FFCC00"
            : "#00FF00";
        const circle = new (window as any).google.maps.Circle({
          strokeColor: riskColor,
          strokeOpacity: 0.8,
          strokeWeight: 2,
          fillColor: riskColor,
          fillOpacity: 0.35,
          map,
          center: { lat, lng },
          radius: 1000,
        });
        (map as any)._floodOverlays.push(marker, circle);
      }
    } catch (error) {
      console.error("Error analyzing coordinates:", error);
      setAlertMessage(
        "Error analyzing coordinates. Please check if the backend server is running."
      );
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setAlertMessage("Image size must be less than 10MB");
        setShowAlert(true);
        return;
      }
      if (!file.type.startsWith("image/")) {
        setAlertMessage("Please select a valid image file");
        setShowAlert(true);
        return;
      }
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleImageAnalysis = async () => {
    if (!selectedImage) {
      setAlertMessage("Please select an image first");
      setShowAlert(true);
      return;
    }

    setIsLoading(true);
    setFloodRisk(null);
    setAiAnalysis("");
    try {
      const formData = new FormData();
      formData.append("file", selectedImage);
      const apiResponse = await callAPI("/api/analyze/image", formData);
      const riskData: FloodRiskData = {
        riskLevel: apiResponse.risk_level,
        description: apiResponse.description,
        recommendations: apiResponse.recommendations,
        elevation: apiResponse.elevation,
        distanceFromWater: apiResponse.distance_from_water,
      };
      setFloodRisk(riskData);
      setAiAnalysis(apiResponse.ai_analysis || "");
    } catch (error) {
      console.error("Error analyzing image:", error);
      setAlertMessage(
        "Error analyzing image. Please check if the backend server is running."
      );
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper functions
  const getRiskVariant = (riskLevel: string) =>
    riskLevel === "Very High" || riskLevel === "High"
      ? "destructive"
      : riskLevel === "Medium"
      ? "secondary"
      : "default";
  const getRiskIcon = (riskLevel: string) =>
    riskLevel === "Very High" || riskLevel === "High" ? (
      <AlertTriangle className="h-4 w-4" />
    ) : riskLevel === "Medium" ? (
      <Info className="h-4 w-4" />
    ) : (
      <CheckCircle className="h-4 w-4" />
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-blue-100 rounded-full mr-4">
              <Globe className="h-8 w-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">
              Flood Detection System
            </h1>
          </div>
          <p className="text-slate-600">
            Analyze flood risk using coordinates or upload images for AI-powered
            terrain analysis
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Input Section */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                Analysis Methods
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs
                value={analysisType}
                onValueChange={(value) =>
                  setAnalysisType(value as "coordinates" | "image")
                }
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger
                    value="coordinates"
                    className="flex items-center gap-2"
                  >
                    <MapPin className="h-4 w-4" />
                    Coordinates
                  </TabsTrigger>
                  <TabsTrigger
                    value="image"
                    className="flex items-center gap-2"
                  >
                    <Image className="h-4 w-4" />
                    Image Analysis
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="coordinates" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="latitude">Latitude</Label>
                      <Input
                        id="latitude"
                        type="number"
                        step="any"
                        placeholder="40.7128"
                        value={inputLat}
                        onChange={(e) => setInputLat(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="longitude">Longitude</Label>
                      <Input
                        id="longitude"
                        type="number"
                        step="any"
                        placeholder="-74.0060"
                        value={inputLng}
                        onChange={(e) => setInputLng(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleCoordinateSubmit}
                    disabled={isLoading}
                    className="w-full"
                    size="lg"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <MapPin className="mr-2 h-4 w-4" />
                        Analyze Coordinates
                      </>
                    )}
                  </Button>
                </TabsContent>

                <TabsContent value="image" className="space-y-4 mt-4">
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      {!imagePreview ? (
                        <div className="space-y-4">
                          <Image className="h-12 w-12 mx-auto text-slate-400" />
                          <div>
                            <p className="text-sm font-medium text-slate-700">
                              Upload terrain image
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              JPG, PNG, or GIF up to 10MB
                            </p>
                          </div>
                          <Button
                            onClick={() => fileInputRef.current?.click()}
                            variant="outline"
                            size="sm"
                          >
                            <Camera className="mr-2 h-4 w-4" />
                            Choose Image
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="max-h-48 mx-auto rounded-lg shadow-sm"
                          />
                          <div className="flex gap-2 justify-center">
                            <Button
                              onClick={() => fileInputRef.current?.click()}
                              variant="outline"
                              size="sm"
                            >
                              <Camera className="mr-2 h-4 w-4" />
                              Change Image
                            </Button>
                            <Button
                              onClick={() => {
                                setSelectedImage(null);
                                setImagePreview("");
                              }}
                              variant="outline"
                              size="sm"
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                    <Button
                      onClick={handleImageAnalysis}
                      disabled={isLoading || !selectedImage}
                      className="w-full"
                      size="lg"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Image className="mr-2 h-4 w-4" />
                          Analyze Image
                        </>
                      )}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Risk Assessment
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
                  <p className="text-slate-600">
                    {analysisType === "coordinates"
                      ? "Analyzing coordinates..."
                      : "Analyzing image..."}
                  </p>
                </div>
              )}

              {floodRisk && !isLoading && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getRiskIcon(floodRisk.riskLevel)}
                      <span className="font-semibold">Risk Level</span>
                    </div>
                    <Badge
                      variant={getRiskVariant(floodRisk.riskLevel)}
                      className="text-sm"
                    >
                      {floodRisk.riskLevel}
                    </Badge>
                  </div>

                  <p className="text-slate-600 text-sm leading-relaxed">
                    {floodRisk.description}
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {floodRisk.elevation}m
                      </div>
                      <div className="text-xs text-slate-500">Elevation</div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {floodRisk.distanceFromWater}m
                      </div>
                      <div className="text-xs text-slate-500">From Water</div>
                    </div>
                  </div>

                  {aiAnalysis && (
                    <>
                      <Separator />
                      <div>
                        <h4 className="font-medium text-slate-700 mb-3">
                          AI Analysis
                        </h4>
                        <div className="p-3 bg-slate-50 rounded-lg">
                          <p className="text-sm text-slate-600 whitespace-pre-wrap">
                            {aiAnalysis}
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <h4 className="font-medium text-slate-700 mb-3">
                      Recommendations
                    </h4>
                    <ul className="space-y-2">
                      {floodRisk.recommendations.map((rec, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2 text-sm text-slate-600"
                        >
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {!floodRisk && !isLoading && (
                <div className="text-center py-12 text-slate-500">
                  <Shield className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <p>Choose an analysis method to see flood risk assessment</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Map Section */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-green-600" />
              Interactive Map
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search and Map Controls */}
            <div className="mb-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="flex-1 max-w-md">
                  <Input
                    ref={searchInputRef}
                    placeholder="Search for a location (e.g., New York, NY)"
                    className="w-full"
                  />
                  <div className="text-xs text-slate-500 mt-1">
                    Type to see autocomplete suggestions
                  </div>
                </div>
                <Button 
                  className="bg-gray-800 hover:bg-gray-700"
                  onClick={handleSearch}
                >
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <Button
                  variant={mapType === "terrain" ? "default" : "outline"}
                  size="sm"
                  onClick={() => changeMapType("terrain")}
                >
                  <Mountain className="h-4 w-4 mr-2" />
                  Terrain
                </Button>
                <Button
                  variant={mapType === "satellite" ? "default" : "outline"}
                  size="sm"
                  onClick={() => changeMapType("satellite")}
                >
                  <Satellite className="h-4 w-4 mr-2" />
                  Satellite
                </Button>
                <Button
                  variant={mapType === "street" ? "default" : "outline"}
                  size="sm"
                  onClick={() => changeMapType("street")}
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  Street
                </Button>
                <div className="ml-auto flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      if (clickedRiskData && clickedLocation) {
                        exportRiskAnalysis(clickedRiskData, clickedLocation);
                      }
                    }}
                    disabled={!clickedRiskData || isExporting}
                  >
                    {isExporting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Image className="h-4 w-4 mr-2" />
                    )}
                    {isExporting ? "Exporting..." : "Export Analysis"}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={resetView}
                    disabled={isResetting}
                  >
                    {isResetting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <RotateCcw className="h-4 w-4 mr-2" />
                    )}
                    {isResetting ? "Resetting..." : "Reset View"}
                  </Button>
                </div>
              </div>
            </div>

            {/* Map Container */}
            <div className="relative">
              {mapError ? (
                <div className="w-full h-80 rounded-lg border border-slate-200 bg-slate-50 flex flex-col items-center justify-center">
                  <Globe className="h-16 w-16 text-slate-300 mb-4" />
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">
                    Map Not Available
                  </h3>
                  <p className="text-slate-500 text-center max-w-md">
                    To enable the interactive map, set up a Google Maps API key in
                    .env.local
                  </p>
                </div>
              ) : (
                <div
                  ref={mapRef}
                  className="w-full h-80 rounded-lg border border-slate-200 relative"
                />
              )}

              {/* Zoom Controls */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-10 h-10 p-0 bg-white/90 hover:bg-white"
                  onClick={zoomIn}
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-10 h-10 p-0 bg-white/90 hover:bg-white"
                  onClick={zoomOut}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
              </div>



              {/* Risk Levels Legend */}
              <div className="absolute bottom-4 left-4 z-10 bg-white/95 p-4 rounded-lg shadow-lg">
                <h3 className="font-semibold text-sm mb-2">Risk Levels</h3>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span>Very High Risk</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full bg-orange-500" />
                    <span>High Risk</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <span>Medium Risk</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span>Low Risk</span>
                  </div>
                </div>
              </div>
            </div>



            {/* How to Use Section */}
            <div className="mt-4 p-4 bg-slate-50 rounded-lg">
              <h3 className="font-semibold text-slate-700 mb-2 text-sm">How to use:</h3>
              <p className="text-slate-600 text-xs mb-3">
                Click anywhere on the map to analyze flood risk or search for specific locations.
              </p>
              <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-1">
                  <MousePointer className="h-3 w-3" />
                  <span>Click to analyze</span>
                </div>
                <div className="flex items-center gap-1">
                  <Search className="h-3 w-3" />
                  <span>Search locations</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Dialog */}
      <AlertDialog open={showAlert} onOpenChange={setShowAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Input Error</AlertDialogTitle>
            <AlertDialogDescription>{alertMessage}</AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>



      {/* Risk Analysis Popup */}
      <AlertDialog open={showRiskPopup} onOpenChange={setShowRiskPopup}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Flood Risk Analysis
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowRiskPopup(false)}
                className="h-6 w-6 p-0 hover:bg-slate-100"
              >
                ×
              </Button>
            </AlertDialogTitle>
            {clickedLocation && (
              <div className="text-xs text-slate-500 mb-2">
                Lat: {clickedLocation.lat.toFixed(4)}, Lng: {clickedLocation.lng.toFixed(4)}
              </div>
            )}
          </AlertDialogHeader>
          
          {clickedRiskData && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Risk Level:</span>
                <Badge
                  variant={
                    clickedRiskData.riskLevel === "Very High" || clickedRiskData.riskLevel === "High"
                      ? "destructive"
                      : clickedRiskData.riskLevel === "Medium"
                      ? "secondary"
                      : "default"
                  }
                >
                  {clickedRiskData.riskLevel}
                </Badge>
              </div>
              
              <p className="text-sm text-slate-600">
                {clickedRiskData.description}
              </p>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="font-medium text-blue-600">{clickedRiskData.elevation}m</div>
                  <div className="text-slate-500">Elevation</div>
                </div>
                <div>
                  <div className="font-medium text-blue-600">{clickedRiskData.distanceFromWater}m</div>
                  <div className="text-slate-500">From Water</div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-slate-700 mb-2">Recommendations:</h4>
                <ul className="space-y-1">
                  {clickedRiskData.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm text-slate-600 flex items-start gap-2">
                      <div className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (clickedRiskData && clickedLocation) {
                      exportRiskAnalysis(clickedRiskData, clickedLocation);
                    }
                  }}
                  disabled={isExporting}
                >
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Image className="h-4 w-4 mr-2" />
                  )}
                  {isExporting ? "Exporting..." : "Export"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRiskPopup(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}