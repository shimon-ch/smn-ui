import type { Meta } from "@storybook/react";
import { Button } from "./Button";

export default {
  title: "Button",
} satisfies Meta;

const handleClick = () => {
  console.log("clicked");
}

export const PrimaryButton = () => {
  return (
    <>
      <Button
        onPressChange={() => handleClick}
      >
        デフォルトボタン
      </Button>

      <br />
      <br />

      <Button
        onPressChange={() => handleClick}
      >
        デフォルトボタン
      </Button>

      <br />
      <br />

      <Button
        onPressChange={() => handleClick}
      >
        デフォルトボタン
      </Button>
    </>
  );
};

export const LinkButton = () => {
  return (
    <>
      <Button href="https://google.com" target="_blank">
        リンクボタン
      </Button>
      
      <br />
      <br />

      <Button href="https://google.com" target="_blank">
        リンクボタン
      </Button>

      <br />
      <br />
      
      <Button href="https://google.com" target="_blank">
        リンクボタン
      </Button>
    </>
  );
};
