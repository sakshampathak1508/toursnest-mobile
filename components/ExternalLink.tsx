import { Link } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import type { ComponentProps } from "react";
import { Platform } from "react-native";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function ExternalLink({ href, ...props }: Props) {
  return (
    <Link
      target="_blank"
      {...props}
      // External URLs are valid at runtime; Expo Router's href union is app-route biased.
      href={href as ComponentProps<typeof Link>["href"]}
      onPress={(e) => {
        if (Platform.OS !== "web") {
          e.preventDefault();
          WebBrowser.openBrowserAsync(href);
        }
      }}
    />
  );
}
