"use client";

import { SiGithub } from "@icons-pack/react-simple-icons";

import { Button } from "@/components/ui/button";

export function GithubLink() {
    return (
        <Button
            nativeButton={false}
            render={
                <a
                    href="https://github.com/3x6x9/main-links"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="View mainLinks on GitHub"
                />
            }
            variant="ghost"
            size="icon"
        >
            <SiGithub aria-hidden="true" />
        </Button>
    );
}
