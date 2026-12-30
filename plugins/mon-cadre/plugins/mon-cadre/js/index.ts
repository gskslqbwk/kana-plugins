import { lookupModule, withProps } from "@valenced/modules/finders";
import { instead } from "@valenced/patcher";
import { Stores } from "@valenced/discord/flux";

// Remplace par le lien DIRECT vers ton cadre (.png anime)
const CADRE_URL = "https://exemple.com/cadre_rose.png";
const ASSET = "mon-cadre-local";

export default plugin({
  start({ cleanup }: any) {
    const found: any = lookupModule(withProps("getAvatarDecorationURL"));
    const urls = Array.isArray(found) ? found[0] : found;
    if (!urls) throw new Error("Module des decorations introuvable");

    cleanup(instead(urls, "getAvatarDecorationURL", (args: any[], original: any) =>
      args[0]?.avatarDecoration?.asset === ASSET ? CADRE_URL : original(...args)));

    const me: any = (Stores as any).UserStore.getCurrentUser();
    if (!me) throw new Error("Utilisateur pas encore charge");
    const ancien = me.avatarDecorationData;
    me.avatarDecorationData = { asset: ASSET, skuId: "0" };
    cleanup(() => { me.avatarDecorationData = ancien; });
  },
});
