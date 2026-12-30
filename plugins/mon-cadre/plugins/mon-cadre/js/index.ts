import { lookupModule, withProps } from "@valenced/modules/finders";
import { instead } from "@valenced/patcher";
import { Stores } from "@valenced/discord/flux";

// Chaque fichier cadres/NOM.png de ton depot est un cadre : aucune limite.
const DOSSIER = "https://raw.githubusercontent.com/gskslqbwk/kana-plugins/main/cadres/";
const DEFAUT = "cadre_rose"; // cadre affiche au demarrage
const PREFIXE = "mon-cadre:";

const lien = (nom: string) => DOSSIER + encodeURIComponent(nom) + ".png";
const premier = (r: any) => (Array.isArray(r) ? r[0] : r);

export default plugin({
  start({ cleanup }: any) {
    const urls: any = premier(lookupModule(withProps("getAvatarDecorationURL")));
    const messages: any = premier(lookupModule(withProps("sendMessage", "editMessage")));
    const me: any = (Stores as any).UserStore.getCurrentUser();
    if (!urls || !messages || !me) throw new Error("Module Discord introuvable");

    const ancien = me.avatarDecorationData;
    const mettre = (nom: string) => {
      me.avatarDecorationData = { asset: PREFIXE + nom, skuId: "0" };
    };

    cleanup(instead(urls, "getAvatarDecorationURL", (args: any[], original: any) => {
      const asset: string = args[0]?.avatarDecoration?.asset ?? "";
      return asset.startsWith(PREFIXE) ? lien(asset.slice(PREFIXE.length)) : original(...args);
    }));

    // "!cadre NOM" change de cadre, "!cadre off" le retire. Le message n'est pas envoye.
    cleanup(instead(messages, "sendMessage", async (args: any[], original: any) => {
      const match = /^!cadre\s+(\S+)$/.exec((args[1]?.content ?? "").trim());
      if (!match) return original(...args);
      const nom = match[1];
      if (nom === "off") me.avatarDecorationData = ancien;
      else if ((await fetch(lien(nom), { method: "HEAD" })).ok) mettre(nom);
    }));

    mettre(DEFAUT);
    cleanup(() => { me.avatarDecorationData = ancien; });
  },
});
