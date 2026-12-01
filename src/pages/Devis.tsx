import { Helmet } from "react-helmet-async";

import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator, Calendar, Clock, Download, MessageCircle, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/services/api";
import axios from "axios";
import rates from "../../backend/content/quote-rates.json";

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const format = (cents: number) => euros.format(cents / 100);

const Devis = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: "call-center",
    agentCount: [10],
    hours: [40],
    additionalServices: false,
    additionalLanguages: false,
    crm: false,
    priority: "standard"
  });
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState<null | {
    basePrice: number;
    additionalServices: number;
    additionalLanguages: number;
    crmIntegration: number;
    prioritySupport: number;
    monthlyTotal: number;
    firstMonthTotal: number;
  }>(null);

  const requestKey = useRef<string>();
  const estimateInput = () => ({
    service: formData.service, agentCount: formData.agentCount[0], hours: formData.hours[0],
    additionalServices: formData.additionalServices, additionalLanguages: formData.additionalLanguages,
    crm: formData.crm, priority: formData.priority,
  });

  const nextStep = async () => {
    if (step === 1 && (!formData.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim()) || formData.phone.trim().length < 5)) {
      toast({ title: "Coordonnées invalides", description: "Vérifiez le nom, l’e-mail et le téléphone.", variant: "destructive" });
      return;
    }
    if (step === 3) {
      setLoading(true);
      try {
        const response = await api.post('/contact/quote/estimate', estimateInput());
        setQuote(response.data);
      } catch {
        toast({ title: "Le calcul est indisponible", variant: "destructive" });
        return;
      } finally {
        setLoading(false);
      }
    }
    setStep(step + 1);
  };

  const previousStep = () => {
    setStep(step - 1);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    requestKey.current = undefined;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSliderChange = (name, value) => {
    requestKey.current = undefined;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSwitchChange = (name, checked) => {
    requestKey.current = undefined;
    setFormData({
      ...formData,
      [name]: checked
    });
  };

  const handleSelectChange = (name, value) => {
    requestKey.current = undefined;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      requestKey.current ??= crypto.randomUUID();
      await api.post('/contact/quote', {
        ...estimateInput(), request_key: requestKey.current, full_name: formData.name.trim(),
        email: formData.email.trim(), phone: formData.phone.trim(), company: formData.company.trim(),
      });
      requestKey.current = undefined;
      toast({
        title: "Demande envoyée !",
        description: "Votre demande de devis a été envoyée avec succès. Un conseiller vous contactera prochainement."
      });

      // Attendre 2 secondes puis rediriger vers la page d'accueil
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error("Erreur lors de l'envoi du devis :", error);
      toast({
        title: "Erreur",
        description: axios.isAxiosError(error) ? error.response?.data?.message ?? "Envoi indisponible." : "Envoi indisponible.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const serviceOptions = [
    { value: "call-center", label: "Centre d'appels", icon: Phone },
    { value: "appointment-scheduling", label: "Prise de rendez-vous", icon: Calendar },
    { value: "live-chat", label: "Chat en direct", icon: MessageCircle },
    { value: "support-24-7", label: "Support 24/7", icon: Clock }
  ];

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom complet *</Label>
              <Input 
                id="name" 
                name="name" 
                placeholder="Votre nom" 
                value={formData.name} 
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email professionnel *</Label>
              <Input 
                id="email" 
                name="email" 
                type="email" 
                placeholder="votre.email@entreprise.com" 
                value={formData.email} 
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Téléphone *</Label>
              <Input 
                id="phone" 
                name="phone" 
                placeholder="Votre numéro de téléphone" 
                value={formData.phone} 
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Entreprise (optionnel)</Label>
              <Input 
                id="company" 
                name="company" 
                placeholder="Nom de votre entreprise" 
                value={formData.company} 
                onChange={handleChange}
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Service principal</Label>
              <Select 
                name="service" 
                value={formData.service} 
                onValueChange={(value) => handleSelectChange("service", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez un service" />
                </SelectTrigger>
                <SelectContent>
                  {serviceOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center">
                        <option.icon className="mr-2 h-4 w-4" />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Nombre d'agents: {formData.agentCount[0]}</Label>
              <Slider 
                value={formData.agentCount} 
                min={1} 
                max={50} 
                step={1}
                onValueChange={(value) => handleSliderChange("agentCount", value)} 
              />
            </div>
            
            <div className="space-y-2">
              <Label>Heures par semaine et par agent : {formData.hours[0]}</Label>
              <Slider 
                value={formData.hours} 
                min={10} 
                max={168} 
                step={1}
                onValueChange={(value) => handleSliderChange("hours", value)} 
              />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Services additionnels</Label>
                <p className="text-sm text-muted-foreground">
                  Support multicanal, enquêtes de satisfaction, rapports personnalisés
                </p>
              </div>
              <Switch 
                checked={formData.additionalServices} 
                onCheckedChange={(checked) => handleSwitchChange("additionalServices", checked)} 
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Support multilingue</Label>
                <p className="text-sm text-muted-foreground">
                  Anglais, espagnol, arabe et autres langues
                </p>
              </div>
              <Switch 
                checked={formData.additionalLanguages} 
                onCheckedChange={(checked) => handleSwitchChange("additionalLanguages", checked)} 
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Intégration CRM</Label>
                <p className="text-sm text-muted-foreground">
                  Integration avec votre système de gestion client existant
                </p>
              </div>
              <Switch 
                checked={formData.crm} 
                onCheckedChange={(checked) => handleSwitchChange("crm", checked)} 
              />
            </div>
            
            <div className="space-y-2 pt-2">
              <Label>Niveau de priorité</Label>
              <Select 
                name="priority" 
                value={formData.priority} 
                onValueChange={(value) => handleSelectChange("priority", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez un niveau" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Calculator className="w-12 h-12 mx-auto text-primary mb-4" />
              <h3 className="text-2xl font-bold mb-1">Votre devis estimatif</h3>
              <p className="text-muted-foreground mb-6">
                Ce devis est une estimation basée sur les informations fournies.
              </p>
            </div>
            
            {quote && (
              <div className="space-y-4">
                <div className="border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Service de base:</span>
                    <span className="font-medium">{format(quote.basePrice)}</span>
                  </div>
                  
                  {quote.additionalServices > 0 && (
                    <div className="flex justify-between">
                      <span>Services additionnels:</span>
                      <span className="font-medium">{format(quote.additionalServices)}</span>
                    </div>
                  )}
                  
                  {quote.additionalLanguages > 0 && (
                    <div className="flex justify-between">
                      <span>Support multilingue:</span>
                      <span className="font-medium">{format(quote.additionalLanguages)}</span>
                    </div>
                  )}
                  
                  {quote.crmIntegration > 0 && (
                    <div className="flex justify-between">
                      <span>Intégration CRM ponctuelle :</span>
                      <span className="font-medium">{format(quote.crmIntegration)}</span>
                    </div>
                  )}
                  
                  {quote.prioritySupport > 0 && (
                    <div className="flex justify-between">
                      <span>Support prioritaire:</span>
                      <span className="font-medium">{format(quote.prioritySupport)}</span>
                    </div>
                  )}
                  
                  <div className="border-t my-2 pt-2 flex justify-between font-bold">
                    <span>Total mensuel estimé HT :</span>
                    <span className="text-primary">{format(quote.monthlyTotal)}</span>
                  </div>
                  {quote.crmIntegration > 0 && (
                    <div className="flex justify-between font-bold">
                      <span>Total du premier mois HT :</span>
                      <span>{format(quote.firstMonthTotal)}</span>
                    </div>
                  )}
                </div>

                <p className="text-sm text-muted-foreground">
                  Estimation en euros hors taxes, calculée sur 52 semaines réparties sur 12 mois. Les frais ponctuels de CRM ne sont facturés que le premier mois.
                </p>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const progressPercentage = (step / 4) * 100;

  return (
    <div className="py-12 container max-w-4xl">
      <Helmet><title>Demande de devis | TopCenter</title></Helmet>
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Demande de devis</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Obtenez une estimation personnalisée pour vos besoins en relation client
        </p>
      </div>

      <div className="flex mb-8">
        <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
          <div 
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      <Tabs defaultValue="formulaire" className="mb-8">
        <TabsList className="grid grid-cols-2">
          <TabsTrigger value="formulaire">Formulaire</TabsTrigger>
          <TabsTrigger value="services">Nos services</TabsTrigger>
        </TabsList>
        <TabsContent value="formulaire">
          <Card>
            <CardHeader>
              <CardTitle>
                {step === 1 && "Vos coordonnées"}
                {step === 2 && "Vos besoins principaux"}
                {step === 3 && "Options supplémentaires"}
                {step === 4 && "Votre devis"}
              </CardTitle>
              <CardDescription>
                {step === 1 && "Renseignez vos informations de contact"}
                {step === 2 && "Dites-nous ce dont vous avez besoin"}
                {step === 3 && "Personnalisez votre offre"}
                {step === 4 && "Récapitulatif de votre demande"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderStep()}
            </CardContent>
            <CardFooter className="flex justify-between">
              {step > 1 ? (
                <Button variant="outline" onClick={previousStep} disabled={loading}>
                  Précédent
                </Button>
              ) : (
                <div></div>
              )}
              
              {step < 4 ? (
                <Button onClick={nextStep} disabled={loading}>
                  Continuer
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading ? "Envoi en cours..." : "Envoyer ma demande"}
                </Button>
              )}
            </CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="services">
          <div className="grid md:grid-cols-2 gap-6">
            {serviceOptions.map((service) => (
              <Card key={service.value} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <service.icon className="w-10 h-10 text-primary mb-2" />
                  <CardTitle>{service.label}</CardTitle>
                  <CardDescription>
                    {service.value === "call-center" && "Gestion professionnelle de vos appels clients"}
                    {service.value === "appointment-scheduling" && "Organisation efficace des rendez-vous"}
                    {service.value === "live-chat" && "Support instantané en ligne"}
                    {service.value === "support-24-7" && "Assistance complète 24h/24 et 7j/7"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">
                    {service.value === "call-center" && "Notre service de centre d'appel comprend des équipes formées pour représenter votre marque et gérer tous les types d'appels entrants et sortants."}
                    {service.value === "appointment-scheduling" && "Notre service de prise de rendez-vous vous permet d'optimiser votre agenda et de réduire les absences grâce à nos systèmes de confirmation et de rappel."}
                    {service.value === "live-chat" && "Notre service de chat en direct offre à vos clients une assistance immédiate sur votre site web, augmentant ainsi les taux de conversion et la satisfaction client."}
                    {service.value === "support-24-7" && "Notre service de support 24/7 garantit une présence constante pour vos clients, quelle que soit l'heure, assurant une expérience client optimale."}
                  </p>
                  <div className="font-medium">À partir de {rates[service.value as keyof typeof rates].basePrice}€ / heure / agent</div>
                </CardContent>
                <CardFooter>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      requestKey.current = undefined;
    setFormData({...formData, service: service.value});
                      setStep(1);
                    }}
                  >
                    Choisir ce service
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="text-center mt-8">
        <p className="text-muted-foreground">
          Besoin d'une solution sur mesure ? <a href="/contact" className="font-medium text-primary hover:underline">Contactez-nous directement</a>
        </p>
      </div>
    </div>
  );
};

export default Devis;
