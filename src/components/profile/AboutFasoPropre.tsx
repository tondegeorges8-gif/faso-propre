import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info, Target, Flag, Sparkles } from 'lucide-react';

const AboutFasoPropre: React.FC = () => (
  <Card className="shadow-card">
    <CardHeader className="pb-2">
      <CardTitle className="text-lg flex items-center gap-2">
        <Info size={20} className="text-primary" /> À propos de Faso Propre
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4 text-sm">
      <p className="font-semibold text-primary">« Un geste, une ville transformée »</p>
      <div>
        <h3 className="font-semibold flex items-center gap-2"><Sparkles size={16} /> Ce que permet Faso Propre</h3>
        <p className="text-muted-foreground mt-1">
          Signaler en quelques secondes, avec photo, message vocal et position GPS, les problèmes du quotidien :
          insalubrité, eau (ONEA), électricité (SONABEL), sécurité routière (UNASER), voirie, mairie, police municipale et nationale.
          Chaque signalement est transmis directement au service concerné et vous suivez son traitement en temps réel.
        </p>
      </div>
      <div>
        <h3 className="font-semibold flex items-center gap-2"><Target size={16} /> Notre but et nos objectifs</h3>
        <ul className="list-disc pl-5 text-muted-foreground mt-1 space-y-1">
          <li>Rapprocher les citoyens des autorités et services publics.</li>
          <li>Accélérer la résolution des problèmes dans chaque quartier.</li>
          <li>Rendre le suivi des signalements transparent.</li>
          <li>Récompenser l’engagement civique des citoyens.</li>
        </ul>
      </div>
      <div>
        <h3 className="font-semibold flex items-center gap-2"><Flag size={16} /> Notre ambition citoyenne</h3>
        <p className="text-muted-foreground mt-1">
          Faire de chaque Burkinabè un acteur du changement, pour des villes plus propres, plus sûres et mieux entretenues
          partout au Burkina Faso.
        </p>
      </div>
    </CardContent>
  </Card>
);

export default AboutFasoPropre;
