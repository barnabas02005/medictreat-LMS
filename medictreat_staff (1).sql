-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 13, 2026 at 01:44 PM
-- Server version: 10.4.27-MariaDB
-- PHP Version: 8.1.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `medictreat_staff`
--

-- --------------------------------------------------------

--
-- Table structure for table `account_theme`
--

CREATE TABLE `account_theme` (
  `id` int(11) NOT NULL,
  `theme` varchar(300) NOT NULL,
  `status` int(11) NOT NULL,
  `date_created` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `account_theme`
--

INSERT INTO `account_theme` (`id`, `theme`, `status`, `date_created`) VALUES
(1, 'linear-gradient(45deg, #FF512F, #DD2476)', 1, '2025-02-06 00:03:30'),
(2, 'linear-gradient(90deg, #36D1DC, #5B86E5)', 1, '2025-02-06 00:03:30'),
(3, 'linear-gradient(180deg, #FDC830, #F37335)', 1, '2025-02-06 00:03:30'),
(4, 'linear-gradient(135deg, #1A2980, #26D0CE)', 1, '2025-02-06 00:03:30'),
(5, 'linear-gradient(225deg, #7F00FF, #E100FF)', 1, '2025-02-06 00:03:30'),
(6, 'linear-gradient(60deg, #56AB2F, #A8E063)', 1, '2025-02-06 00:03:30'),
(7, 'linear-gradient(30deg, #FF9A9E, #FAD0C4)', 1, '2025-02-06 00:03:30'),
(8, 'linear-gradient(45deg, #D4145A, #FBB03B)', 1, '2025-02-06 00:03:30'),
(9, 'linear-gradient(90deg, #FC466B, #3F5EFB)', 1, '2025-02-06 00:03:30');

-- --------------------------------------------------------

--
-- Table structure for table `member`
--

CREATE TABLE `member` (
  `id` int(11) NOT NULL,
  `fullname` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mobilenumber` varchar(255) NOT NULL,
  `displayname` varchar(255) NOT NULL,
  `password` varchar(330) NOT NULL,
  `profilepicture` varchar(300) DEFAULT NULL,
  `app_theme` int(11) NOT NULL,
  `account_theme` int(11) NOT NULL,
  `status` int(11) NOT NULL,
  `date_created` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `member`
--

INSERT INTO `member` (`id`, `fullname`, `email`, `mobilenumber`, `displayname`, `password`, `profilepicture`, `app_theme`, `account_theme`, `status`, `date_created`) VALUES
(1, 'Barnabas Atunde', 'barnabasatundeJ@gmail.com', '09038938934', 'Barnabas', '$argon2id$v=19$m=65536,t=4,p=1$MUZpQ0VDRWJacW1DT1RvRw$pU2TuzLWmkiD8udWOozDpw7VGTorm7GhMk4IOIqx8f8', '1738799970_WhatsApp Image 2024-10-08 at 12.33.22 PM.jpeg', 0, 0, 1, '2025-02-06 00:59:30'),
(2, 'Joe Michael', 'jowmike@gmail.com', '08023983928', 'Joeyy', '$argon2id$v=19$m=65536,t=4,p=1$STR4VnJzdWxjSlRjREluYQ$iogIWWB1a/Cn7aWcH4Lp+785bnzn9QOay1CPaLsTD38', NULL, 0, 0, 1, '2025-02-06 02:05:53'),
(6, 'Joseph Daniel', 'josephdaniel@gmail.com', '09038393833', 'Joseph Danny', '$argon2id$v=19$m=65536,t=4,p=1$NElLbkJGRm9MUjZhTFRlSw$mliNQtK6LqKOcB2Hg9DgJFsZHM57VELvofLWlsV/lsc', '1738848551_Screenshot_20250201-182956.png', 0, 0, 1, '2025-02-06 11:45:24'),
(7, 'James kola', 'jameskola@gmail.com', '08077563128', 'James Kola', '$argon2id$v=19$m=65536,t=4,p=1$eTRTcWNWZ09FR2hvWUVULg$cN0/AAB3XSBXDf8eL0a8Tu9PY+OrAhtJPiDSBO28Jzs', '1738848551_Screenshot_20250201-182956.png', 0, 0, 1, '2025-02-06 14:29:11'),
(8, 'Samuel Jide', 'samueljide@gmail.com', '08055632545', 'Samdmy', '$argon2id$v=19$m=65536,t=4,p=1$dXhLeGtzM3ZhOFlUWGY5Mw$PtBq2nC4lSKFoYVYdbLCkLMB8rmyz/ghy09i5EogUN0', '1738880775_Screenshot_20250206-083223.png', 0, 0, 1, '2025-02-06 23:26:15'),
(9, 'Tosin Luke', 'tosinluke@gmail.com', '08077883034', 'Tosinn Luke', '$argon2id$v=19$m=65536,t=4,p=1$NElLbkJGRm9MUjZhTFRlSw$mliNQtK6LqKOcB2Hg9DgJFsZHM57VELvofLWlsV/lsc', '1739663682_image_fx_ (5).jpg', 0, 0, 1, '2025-02-16 00:54:43'),
(10, 'vvv', '323@gmail.com', '44444444444', '', '$argon2id$v=19$m=65536,t=4,p=1$SGNSZlU3aWc2a3MvRmhoTA$3tdh/l9J2SDSeNE5VkbNvUxeAl1M+vvTmyELMVg1ofo', NULL, 0, 0, 1, '2025-03-17 21:16:31'),
(11, 'Barnabas Atunde', 'atundebarnabas@gmail.com', '08077819857', 'Barnabas', '$argon2id$v=19$m=65536,t=4,p=1$QTQ5M3VubS9uLmo4bVU0SA$tEYbGvf80CWqbozVqUmBIsdpA8O9A/qCXb8/dcifyBE', '1739663682_image_fx_ (5).jpg', 0, 0, 1, '2025-03-19 21:32:57'),
(12, 'Landler John', 'landlerjohn1346@gmail.com', '09088776118', 'Landler', '$argon2id$v=19$m=65536,t=4,p=1$NnBtZHhTWjd0U0tiMEpmVw$CNYZ4Wk1Y2urCFqaaFiwBf1c/C+vj4pvN5VQa6PNBVo', NULL, 0, 0, 1, '2025-04-12 20:08:47'),
(13, 'Mike Campus', 'mikeycampy@gmail.com', '09022334466', '', '$argon2id$v=19$m=65536,t=4,p=1$MFg3R2RBN0R5eUlZNkQxYg$7baY/CGO2YBrxujwMBMM8dRGhWFuIvkH02lyNVxsOmU', NULL, 0, 0, 1, '2025-04-22 14:23:11');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `role` varchar(255) NOT NULL,
  `status` int(11) NOT NULL,
  `date_created` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `role`, `status`, `date_created`) VALUES
(1, 'admin', 1, '2025-02-06 12:52:59'),
(2, 'lab', 1, '2025-02-06 13:10:55'),
(3, 'receptionist', 1, '2025-02-06 13:52:15');

-- --------------------------------------------------------

--
-- Table structure for table `staff_role`
--

CREATE TABLE `staff_role` (
  `id` int(11) NOT NULL,
  `staff_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `status` int(11) NOT NULL,
  `date_created` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `staff_role`
--

INSERT INTO `staff_role` (`id`, `staff_id`, `role_id`, `status`, `date_created`) VALUES
(11, 6, 2, 1, '2025-04-20 16:40:29'),
(12, 6, 3, 1, '2025-04-20 16:40:37'),
(39, 13, 1, 1, '2025-04-27 22:39:26'),
(55, 1, 3, 1, '2025-04-28 18:44:12');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `account_theme`
--
ALTER TABLE `account_theme`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `member`
--
ALTER TABLE `member`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `staff_role`
--
ALTER TABLE `staff_role`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `account_theme`
--
ALTER TABLE `account_theme`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `member`
--
ALTER TABLE `member`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `staff_role`
--
ALTER TABLE `staff_role`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=66;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
