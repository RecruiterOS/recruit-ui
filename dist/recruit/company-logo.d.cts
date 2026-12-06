import * as react from 'react';

interface CompanyLogoProps {
    name: string;
    /** Company website, used only when lookupByDomain is enabled. */
    website?: string | null;
    /** Try the recorded domain at ReplyNodes and Google when a stored logo is unavailable. */
    lookupByDomain?: boolean;
    /** Keep false for a workspace brand that should retain its own colours. */
    monochrome?: boolean;
    logoUrl?: string | null;
    size?: "xs" | "sm" | "md" | "lg" | "xl";
    square?: boolean;
    alt?: string;
}
declare function companyDomain(website?: string | null): string | null;
/** Use only recorded domains; guessing `name.com` can brand the wrong company. */
declare function companyLogoSources(website?: string | null, logoUrl?: string | null, lookupByDomain?: boolean): string[];
/** A fresh company/source list resets the fallback state without an effect. */
declare function CompanyLogo(props: CompanyLogoProps): react.JSX.Element;

export { CompanyLogo, type CompanyLogoProps, companyDomain, companyLogoSources };
