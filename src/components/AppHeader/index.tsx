import { Grow, Box, Theme, Toolbar, Typography, FormControl, Select, MenuItem } from "@mui/material";
import MuiAppBar, { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";
import { styled, useTheme } from "@mui/material/styles";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { User } from "../../api/services/User/store";
import AvatarMenu from "../AvatarMenu";
import { observer } from "mobx-react"; // or "mobx-react-lite"

interface AppBarProps extends MuiAppBarProps {
  theme?: Theme;
}

interface AppHeaderProps {
  user: User;
  pageTitle: string;
}

const typoStyle = {
  display: "flex",
  alignContent: "center",
  justifyContent: "center",
  lineHeight: 1
};

const AppBar = styled(MuiAppBar)<AppBarProps>(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  backgroundColor: theme.palette.common.black,
  color: theme.palette.common.white,
  height: theme.tokens.header.height
}));

// Added constant for countdown duration to ensure consistency and easy adjustments
const COUNTDOWN_DURATION = 1 * 60 * 60 * 1000; // 1 hour in milliseconds

const AppHeader = React.forwardRef<HTMLDivElement, AppHeaderProps>((props, ref) => {
  const { user, pageTitle } = props;
  const { t, i18n } = useTranslation("app"); // Extracted i18n for language switching
  const theme = useTheme();

// Fix Bug 4: Calculate the absolute target end time once
  const [targetTime] = useState(() => Date.now() + COUNTDOWN_DURATION);
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_DURATION);

  useEffect(() => {
    const intervalRef = setInterval(() => {
      const remaining = targetTime - Date.now();
      if (remaining <= 0) {
        setTimeLeft(0);
        clearInterval(intervalRef);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);
    
    // Clear interval on unmount to prevent memory leaks
    return () => clearInterval(intervalRef);
  }, [targetTime]);

  // Safe time formatting using Math.floor to completely prevent skipping glitches
  const totalSecondsLeft = Math.max(0, Math.floor(timeLeft / 1000));
  const countdownMinutes = `${~~(totalSecondsLeft / 60)}`.padStart(2, "0");
  const countdownSeconds = (totalSecondsLeft % 60).toString().padStart(2, "0");

  // Fix Feature 5: Language change handler
  const handleLanguageChange = (event: any) => {
    i18n.changeLanguage(event.target.value);
  };

  return (
    <AppBar ref={ref} position="fixed" sx={{ width: "100vw" }}>
      <Toolbar sx={{ background: "#08140C 0% 0% no-repeat padding-box" }}>
        <Box sx={{ width: "100%", flexDirection: "row", display: "flex" }}>
          <Box>
            <Typography variant="h6" component="div" color="primary">
              {countdownMinutes}:{countdownSeconds}
            </Typography>
          </Box>
          <Box sx={{ width: 20, height: 20, flex: 1 }} />
          <Box sx={{ flex: 2 }}>
            <Typography
              sx={{
                ...typoStyle,
                color: theme.palette.primary.main,
                mb: theme.spacing(0.5),
                textTransform: "uppercase"
              }}
              variant="h6"
              component="div"
            >
              {t("appTitle")}
            </Typography>
            <Typography
              sx={{ ...typoStyle, textTransform: "uppercase" }}
              variant="overline"
              component="div"
              noWrap
            >
              {pageTitle}
            </Typography>
          </Box>

          {/* Added Language Dropdown Control */}
          <FormControl 
            size="small" 
            sx={{ 
              minWidth: 90, 
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'white' },
              '& .MuiSelect-select': { color: 'white', py: 0.5 }
            }}
          >
            <Select
              value={i18n.language || "en"}
              onChange={handleLanguageChange}
            >
              <MenuItem value="en">EN</MenuItem>
              <MenuItem value="de">DE</MenuItem>
            </Select>
          </FormControl>

          <Box sx={{ flex: 1, justifyContent: "flex-end", display: "flex" }}>
            {user && user.eMail && (
              <Grow in={Boolean(user && user.eMail)}>
                <div>
                  <AvatarMenu user={user} />
                </div>
              </Grow>
            )}
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
});

// Added observer to make the component reactive to MobX store changes
export default observer(AppHeader);
