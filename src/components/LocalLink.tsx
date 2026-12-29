import { Link as RouterLink, type LinkProps } from 'react-router-dom';
import { localizedPath, useI18n } from '../i18n';

/**
 * Lien interne qui garde la langue de la page : sur /nl ou /en, il ajoute le préfixe.
 * Remplace `Link` de react-router-dom partout dans le site.
 */
export function Link({ to, ...rest }: LinkProps) {
  const { lang } = useI18n();
  const target =
    typeof to === 'string'
      ? localizedPath(to, lang)
      : { ...to, pathname: to.pathname ? localizedPath(to.pathname, lang) : to.pathname };
  return <RouterLink to={target} {...rest} />;
}
