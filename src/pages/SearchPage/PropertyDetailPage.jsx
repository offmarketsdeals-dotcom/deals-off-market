import React from 'react';
import { StyleSheet, Document, Page, Text, View, Image, pdf } from '@react-pdf/renderer';
import { Box, Typography, Container, Button, Stack, Grid, Dialog, DialogTitle, DialogContent, DialogActions, Slide, Tooltip, IconButton } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../layouts/Navbar';
import { useApp } from '../../context/AppContext';
import LocationOnIcon from '@mui/icons-material/LocationOn'; // Import Location icon for map button
import LocationSvg from '../../assets/SVG/icon_location.svg'; // Import SVG location icon
import MapIcon from '@mui/icons-material/Map'; // Import Map icon for map button
import ImageSlider from '../../components/DetailPage-Component/ImageSlider'; // Import ImageSlider
import ProductDetails from '../../components/DetailPage-Component/ProductDetails'; // Import ProductDetails
import PropertyDetailItem from '../../components/DetailPage-Component/PropertyDetailItem';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import KingBedIcon from '@mui/icons-material/KingBed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import StraightenIcon from '@mui/icons-material/Straighten';
import PersonIcon from '@mui/icons-material/Person';
import LandscapeIcon from '@mui/icons-material/Landscape';
import GarageIcon from '@mui/icons-material/Garage';
import BuildIcon from '@mui/icons-material/Build';
import ApartmentIcon from '@mui/icons-material/Apartment';
import ComparableSalesTable from '../../components/DetailPage-Component/ComparableSalesTable.jsx';
import RegularRentTable from '../../components/DetailPage-Component/RegularRentTable.jsx';
import CapRateCalculator from '../../components/DetailPage-Component/CapRateCalculator';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import PdfSvg from '../../assets/pdf.svg'; // Import the PDF icon
import CopySvg from '../../assets/copy.svg'; // Import the copy icon
import { saveAs } from 'file-saver';
import Loader from '../../components/HomePage-Component/Loader';
import { toast } from 'react-hot-toast';
// Use the actual logo file converted to base64 for PDF
const OFFMARKET_LOGO_SVG = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTY0IiBoZWlnaHQ9Ijg0IiB2aWV3Qm94PSIwIDAgMTY0IDg0IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIj4NCjxyZWN0IHdpZHRoPSIxNjMuNTc5IiBoZWlnaHQ9Ijg0IiBmaWxsPSJ1cmwoI3BhdHRlcm4wXzMzOV8zMzYpIi8+DQo8ZGVmcz4NCjxwYXR0ZXJuIGlkPSJwYXR0ZXJuMF8zMzlfMzM2IiBwYXR0ZXJuQ29udGVudFVuaXRzPSJvYmplY3RCb3VuZGluZ0JveCIgd2lkdGg9IjEiIGhlaWdodD0iMSI+DQo8dXNlIHhsaW5rOmhyZWY9IiNpbWFnZTBfMzM5XzMzNiIgdHJhbnNmb3JtPSJzY2FsZSgwLjAwNjc1Njc2IDAuMDEzMTU3OSkiLz4NCjwvcGF0dGVybj4NCjxpbWFnZSBpZD0iaW1hZ2UwXzMzOV8zMzYiIHdpZHRoPSIxNDgiIGhlaWdodD0iNzYiIHByZXNlcnZlQXNwZWN0UmF0aW89Im5vbmUiIHhsaW5rOmhyZWY9ImRhdGE6aW1hZ2UvcG5nO2Jhc2U2NCxpVkJPUncwS0dnb0FBQUFOU1VoRVVnQUFBSlFBQUFCTUNBWUFBQUNMVVo2V0FBQUFBWE5TUjBJQXJzNGM2UUFBRW5wSlJFRlVlRjd0bkF1VVZkVjV4Nys5eitQT0RCQ1lHWVJCUjhFaW9pUkZBeHB0Tk5acW04VEVOa1lUb3JIR0I1b20rSWdGaVFsdERjRkdSVVV4Q0ZKZlZNbmJSNUs2K2tpYjJpUmR0VlJOV3FPV3BpYUZ5QURES3dqTXZUUDN2SGJ2Nzg0NTQrVjZBd056TmVjT1o2ODFhOWJNdldlZjczemZmMyt2L2Q5SFNUWXlEZFJSQTZxT2MyVlRaUnFRREZBWkNPcXFnUXhRZFZWbk5sa0dxQXdEZGRWQUJxaTZxak9iTEFOVWhvRzZhaUFEVkYzVm1VMldBU3JEUUYwMWtBR3FydXJNSnNzQWxXR2dyaHJJQUZWWGRXYVRaWURLTUZCWERSeVNnSEljWjZZeHBrbHIvVm91bDl1eVo4K2U3WFhWNmlFODJhRUdxTGFXcHBaNVFSZ3NhRzBiVXpTUjVQS0Z2R2l0bndyRDhDa1IrWWxTcWl1ZnoyODVoREV4cEVjL1pBRFYwdEl5UVNsMWoxZnMrNmdmaEtLVWtoRWpSc2lvVVNObDgyYndZOFJ4SFA3MmkwVnZYUkI0ZnhkRjhqWGY5MzhtSXJ1SHBPVkQ2T0pEQWxCTlRVMlRITXRhVWVqck95Y013d0h6QXFxbXBxYnl6NjVkdThRWXM5ZG5XaXZSMnZLVVV0K0xvdWlmUk9SSHhwaTNCVUdRc3l4cmpJaU0wRm8zYTYwZEVYRzAxbHBFSW1QTUhtUE1KaEg1V2JGWS9Qa2hoS2ZoVDEvSjVYSlRSR1NWNy91bkFaaEswR0JvUU5YUzBsTCsyYjY5UDVXcTlSM0wwakp4NHFSZmRuVnRtQmhGekJNSitLditMaUNjTW1XS3ZQcnFCaWtXaTd1VlV0ZjZ2di9vb1FLcVllMmhjcm5jVkszMS9jVmk4WXdvaXNvMkJVRE56YzA5WVJpTUxCYTlnZjhSK3ZwQnRVT0NJSGlEL1hFK00yZk9rT2VlZTc0bU5wZzNsOHRKYTJ1cmJOdTJUUkpQU0ZnMXh0eVl6K2VYaU1qcjduR1lJbXc0QXdyUDlCMmwxTFRFaTJCMFk4eVBST1FqSW5LRmJWdTNCVUcvalpQd04yYk1HTm15Wllza0FFenN2aTlBY2ExdDJ6SjY5R2g1N2JWZlNSRDBnemNaNUdhbG40V0ZRdUVXRWZHSEtaYjY5VGhNSCs1a3JmVURJbkpDQWd3QUVVVVJvZWQ2RWRrWlAvY1ZJckpjUkpvcXd4L0E2Tzd1M2d0VVhEOWp4b255L1BNLzJVdGxpV2RxYjIrWEhUdDJTRjlmM3dCQUs0Rk15TFJ0Kzc2K3Z1S2ZpOGl2aHFuZWh4K2dITWQ1bDliNlljL3ozcDRZTkFiVHQwUmtqb2pzcURMbUxCRlpJU0x0Q2FnQXllVEprMlhkdW5VRDRhOFdvQkt2MXRsNWhMenl5cy9MWG82QnQvSjlmekZ6MnJaOVpSTCtMTXZDVTMxRmEzM0RjRzFORENzUFpkdjJhVnJwaDRJd21KcDRKdHUySkFqQ2UwcmUrSXNWbnFuYVFRQ3FaVXFwY1lBUVlHRDg4ZVBIbHhQMVlyRklyMHBPT21tbVBQdnNjd01laUp5cnZiMU5ObTNhUEpBejRZbUNJUHhzN1Brb0crZmtjdTZkU2I1RytMTnQrN3RhNjAvbDgvbnU0ZWFwaGcyZ2JOcytPNHJNSTBhaUkwejBPaWlDSUxnekJsUFBmb3gzdm9qY3JaUTZLdkZzZ0hIU3BFbXlZVU1YSG1jQVVBQnUxS2hSY3VTUm5iSjI3VnFoNnVOL3J1c0d4V0tSa0VvWXJSenpiTnUrTlF4RGg3a0JwK000UDFCS1hkN1gxN2QrT0lGcVdBREt0dTMzaXNoRFlSaDJWb1c1dnl6bFI3ZUpTSDZRUnZ2OU9QeVIwSmVIMXBaTW1OQWgrWHhlamoxMlN0bERBU1JhQmwxZFhRUGV5clp0My9mOWEwWGsvbktYdEdvNGpqUEhHTE9jQ2hMdzlWZWJ1UitHb2Jsc09JR3E0UUZsV2RhSHdqQmNWZXFDdHlaZ2FtNXVsdDdlM3B0S2pjYzdSS1EvU3g3OE9CTlFLYVdPZjkxVDJkTFIwVkVHRkhrVnRjejY5Yjhjd0kxdDI1N3YrNThVa1crSVNJdUlXQ0pTakl1ZTBYRmx0OE95bkl1VU1uY0dRWEJZUDFnMXJZWTFVUlJkV2l3Vy8zZndJcWIzbXcwTktNdXlMbE5LTFEzRGNIU1MrOWkySGZpK1R3NURvbzFSRDJhY0lDTGYxRm9QNUdMa1BzY2RON1hjcDlxNmRldEF6aVFpZEVNdkZwRi9qS3ZGZTBYVXVXUEh0bTkyWGVmd1hidDJqOHZuODk4V2tUOFJrVzJXV09lRkVpMVhTZzZ2Q0g4dkdXTXU5anp2cHdjamJKcXVhVmhBT1k1enBldTZLL0w1UE5zZTVSQ2l0U3FHWWZTbkluSmZsWkxQTFJuODNZNWp0UnFqZW8weDMzZGQ2N2VOMFZPRElOZ1RCQUdiZWJlTFNHVkhjN3FJL0pWUzZ0VHFibmh5UDJNQWsvbUVpUHg5eGYyK0xpTHZhMjBkczk1eDNBbmJ0Mjl2aTZMb2V5SnllVVdGU1dpOVR5bDFUTElRbXBxYWZocUc0U1dORHFwR0JCUmJadGVXOXRLV2tpaFhESG83R08xdmFxellyMnV0TDZUeUk4eTRycnV5cmEzMWdrMmJOaWVoeDQraTZIZ1IrVVhWdGRORTVHR2wxQ25Wb01KanNaMGpJczlVWFhPMGlJeHNhbXJhUlZTTG9xalo4enh5cXYrcCt0NE10b1JFQk9DV0Y0UXhack9JQUxiL1RwUFhPUkJaR2cxUWdHbSs0emhmOGp6UFNsWjN2Qkg3R1JGNXZNYkQwN1NrOTNOQkFpaXQ5UjBkSFIxWGRIVnRiRTlZQnI3dlR4V1JXbmtNQ2ZxWHRkYnZyK3FlLzdPSS9MR0lWSmIrT1lvREVUbW51Ymw1cmV1NlIrM2V2YnZER1BNUGRPYmo4RmdwSXFDNnYwU2ZtY25jL1Y1V2IxQktYUm9Fd2I4Y2lDSFQ4dDFHQXRSSXJmVTFXdXRiazcyMmVGV1R3MVNIbldyOVB0alcxam83SVJQMDlQUmMxOXJhK25IZjkwNUZBVDM1d2tiUDg5NWRNdnFydjhZd1I1S1RhYTNQVFRhWTQyYnB2NHNJN1laS1VCRTZ6OVphdjJSWjFvVFN4dkJ2aWNqM1JZUzhyaFlONWhnUmVVcHJmVndDS3R1MnR4cGp6ZytDNE4vU0FwVEJ5dEVvZ0JvdG9oZG9MWit0M09RMXhoQWF5SmxJaVBjMVptbXRUNkNEcmJVMkluMFBSNUY3Y2hSRjVGQUFzbGxFL3JwR0Y3MXl6cU5FNUI2dDlYa0pxR0pBUHkwaWw0bkloc0VxdmNiMzhJNEE5cXdrdExxdXZjMFk5V25QODU0WXdyeHYrYVdOQUtqV1VuMytCYTMwWnlMek9tUEFHRU40K3JTSVlOQjlqUkdVODNpWEpPUlpsblZYZTN2N2hkM2QzWWYzNXkrU04wWUlQL3NyM2R0RTVFSExzajZjYktmRW9IcEpSRDVRQjFBOXFKUTZQUW5scnV2MkdXT3U4anp2SzI4NU1nN3lobWtIMUZnYWs0N2p6RTRTOE5pQWVDWks5ZjhheEhQamZWYnZuVVBadDQ4Yk4vWVRtelp0Nm9nQlZZZ0JCVHR6ZjRNOXYxdTAxcC9jMjF2S2l5TG1VaEg1ei8xTnNJL1BKNHJJVXJ4Z0V2NUdqQmhSRElKZ1RsOWYzOE5EbVBjdHV6VE5nRHBDUk83U1dzK3FDakZyUk9SS0VYbjVBTFJFV1B3angzSEdCSDdRWThRODREak9pVUVRbkd5TWdXWEo5c2Zja3NjYkxKY2N0dWJ0V3V1cktrRmxLZlZ5RUVVazZvTUIrcThUSDYrNXhMS3NjbFhLWUY5UktYV1Y3L3NQSHNBei8wYSttbFpBZFNxbGxsbVdkUjZocGFLYSszRmNMYVdoQWZpMlVoZitjN1p0ZlQ3aFZQVXpnR1ZERkVVZkxWVjYvekVFaTQ2TFBkVkZTVTRGVFRtSy9CdUt4UUNpWG1wSEdnRjFqRkpxdVZMcXZWVmNwaC9FT1ZOMVArYzNxVnp5czdtdTZ5NGlKQ2ZBVjBwdGlhSUlCZ05rdm9NZDVJNTMyTFk5TzZscSswRVZMZkE4ajBveWxlelB0QUZxbWloWnJVVE5xR29rVXVsOHJ0VDNTU1BoSDdkMG5WTHFEbU9NM1orVG9WYTF6WmpvUTZXdU9hMkZneDJBNmlhbDFQV1Z0Sm9vaXBaR1VRUlJiN0NiM2dkNy93TytMazJBbXFxVWVrQXA5WjZxWGc4YnJuOVc2alg5M3dFLzNWdDd3ZVdsUXpTM0dTT0VxNlR6dlRVdUh1aERIZXhnYzNtdVpWazNFZjRCSzExNnovTnVKY2VzMFN3OTJQdlU1YnEwQUlwcTdnbmJ0cytvWkRjR1FRQXhEc1VOTmxtdWkxS0dNTWtGcFo3V1l0dTJKdE5FSmFmeWZSL084QTBpTXBUT04xNlFYdGRpcmZWWVFCV0dJY3pUZTB1eUxoeUN2SFcvTkMyQVlzL3MyRklpU3ZWRW1VOTVBOW1JZmJLRS8xMzNoMytUSm54SGlXREhIaUVnZ08xUUtMRTI4VlQ5NUttaGpWTkxXelZVZ2VSUEVBWUplVlM5cVJscEFWUnFGSklKTWpRTlpJQWFtdjZ5cTZzMGtBRXFnMFJkTlpBQnFxN3F6Q2FyTzZCYzE1MFdCTUg1eHBoM2FxMmZ6T1Z5VHhjS0JZaGpETzQzcXVLQUtYOURSSU9BUm5sY1NlN2ZVNHZzWDBlVEpiSWtVMWJmajg4cjVhbjhlMlRWSVZrU1pMNUw5N3pjaElwLytOOXJOV1N1MUVHdDU2eVdqU2tHK3dhWWFybVQyL04vaWg1WXFkenpUUmwxQlJSSG1jSWdmRlJwVmVaTFU5NUdVWlJ3aG5nUU9FRi9FSlA0VVRaVkNneEw2Q2UwQjZpT0lNUlJHYTJOeSszcWxzSHZ4RDJwV3EwRTZNQWNGcWc4eGtSZjZPT1E1T0xxRVVWaStHdEs5L2dZYjFCUlN1a1NwL3VWK0xnVmxTVmt1RE5nT2NRVkdwdStzRE1wMFg5WFJQaWJwaU9FT21SbEt3amVPRWVvRHRQS0doR1pFRG9wQzRsVE1KVnNnZmZGMzBNdXJxZjZXeWtpRVBZd05OVXU5NFZCeW9FSDlBWTE1dXFxWHR6dnhZdXg4aWd6RkJzT21OSUU1aFJGTXRoMG5pOGk2QTY1N29Zei8yWWdxcDZBY3JYV0t6bHJWdm5LSERZMnd6QzhNQ2FaMFRlQisvT2xlT1hTSHRoazIzWmJFQVNQd09IbUZUaXhZbnRMbEpCbmF6dzBaSCtNK3ZrcXBXRWdXSnNZQkVBa3EvQWlGR3haMXFJd0RCTnVFWXdCcnVlNzNKZFdCVDBrdkNRYnp3Q1F2K245UUx5N3pyS3NCV0VZd2gyZlhXSVUwQUVIQkhnbURFUjdnTWJyTzBVRVF0MGk5dUpLNzFDQTFzSkdNVWRsa3NFK0gvdHhOOFlMQzMxd0x3RFA1aStVWUZpZnl5MlI3ckIvMFdHblNwb09oRDhXNS9nWWFOdml5U0hyUFJrdkZCWmtNcUQ1SURQM1pINjNKQ2ZIOHV2K25vVjZBcXJaVXRaanlsSWZMTWUyZm81MCtTYzA1bXFKb3NkaXBYSEVpUE5yaVFzSE9Ld2NESFJWVFA5Z0M0UC9Wdyt1blZkNko5UGlLSXJnWXdNS1BCVXIvZXBjTHJla1dDemlLWmlIeGg4cmszTjVaOGZzQkR3THJFd013YlhjQTY4RElGanh5MkxQZGFaUzZrSmpESlFSUEFNci9qdXhNQUFPNEdEUVdxOVN4R0FjVkxndTlqclZ6d0RBV1ZCNFBEd1k0ZS8wR0lTekhjZHhmZDluWVFIcWhFNEQ0Q3YxY1U3NUFJVkl1K2wvMXEvRk56a3VCaFF2QTZua3BlTzFBUlVMaE9kbnNiM3hGVE4xY0ZsMUExUm5aMmZ6enAyN0hwcysvUjBmbkRWcmxoeDk5Tkd5WnMwYVdiVnFGV2Zrcm82aTZMR2VucDRWTFMwdEh5a1VDbXowc3JwUktDc1pwZkx1QWZJcG1vQjh4aXNLV2FtVmcyYmhqWlp0M1JJRzRjYjRxQlFyR3dYZjdycnVKTS96L2paV0hNWStEKzRTV3pkYXFRY2lZL0JnWHkwWlkwS3BPZmdYSXZMMitDeGRrMUw2VW1NaUtER3NZb3pFL2x6ZUdBTU5GME5nVU1JeEhoSXdZUmlBeUgxdUZwRVhZa0U1Z29XQjU0a0lYUExxQWIwRlFPSDVlQVlHdkN4MkJmQXV5QUEzdmtjcDVmSHlzbmlUbVdzWXlJNnVTQlh3U0hnNERtZmdCWGtlRmhUZXFOSkRjYzBsTVFlZStWbThQNndEZnQ0d1JkMEFkZWFabHpVRndTOVdMTGxyeWVVbnpaeFo5bERza2ovNjZDUHJubnp5MjRzTGhjSVRhNTU1NWw0L0RDYzFOemN2aUtKb1o2RlE0QkFtRDQ2SHd0RGtVZVFqL0I5REpRcFBCTWREM1dEYjloZUNJQ0QwRURvNHpBazRWcnF1KzJIUDgyQmRZblNlalgxQWpJU0JBUW1oZ252d1lxaEY4Sm0wMXFGU3l2SjlIMitVYkxqT1VTS1htUDV3Q0REd05zeUQ1MlMxdnorZUJ5OUxMb2duU1E2VTRxRld4OWZWMnNQRHNKeG81cGw1eXgyRE1FbXVkYmZydXVzOXo4UERFVGJKcndBeW9DS2s4a3dRQ3dFWGtZRG5BUEJ3dWJnbjl5WVNBS2hhckl6TytIcENMRG9hQ2htd0poN3JCaWhtbno5Ly9oZm56cHQ3VThkNElrcDV2MG02Tm5TOThQZ1RqeS9xNnVwNitxdXJWOSs5YmNmT25FaUVnU3JEeGNueGtTS01WWDBzcVZKd0FFVUl3c2p2aVE4SWtHeVNHL0g2SHJ3UnlzY1Q0WjBBRDk0T1R3TFZoT3U1TjdRUzl0ZElxREVrWHVOVGNaaGhCUU5Xd2diaGpjODQyb1RuWXBzRGIzQml5WmdMWW8rS0Rza0ZFem9KMjBqdzB3bVR0ZWpKaER5U2JvN1A0NkU1ZG9XOEZCUTNPNDdURm9jODdndnhqOURFWitRN25NQWhvVDRsVGhrQUcxc3hlSE5DT0JSbDdzMjFnSkhuUmk3T0piSTRPU1pHNGNNQzQvbnI3cVhxQ3FobHk1Wjk3UGpqcDExOCt1bW4vU0VIQXZMNXZIbnhoUmR2Zm5udHl3OXQzcnk1ZStXS2xVdTd0M2F6eWdrWmxlVTBZWUxEbVR6a3ZnQUZ1QUFkeHNkTE1CY25YcWlpVUh4eVdCUFB4UTloQUFQZ1BhaVlVRFM1Qzc4QlZwSkRFVHI0SG1mN0FDdWZueFhMQXlDWkYzbDVnd3RKTmE4RlNsNitBU2lwWkdGRU1FajBDU21BNWw5ckxHTzhBeDRLNEpQN1VTMyt1SlE3M2VMN1BxOTJBVFNBblBBS0dBQVMrU0JlaUFvWnVjbUhDTG1rQUFDSzNJK3dpMWNDVU1sMUpQUjh4dUpnQVZJZ01EK2VDUTg0bElNVmI3NkhXcmh3NGJqZTN0NnpPanNuSGpaKy9EamQyOXZidDNQbnJyWFhYMzlObVdnMmZmcjBVelp1M0NJN2RteXBaak95c2dBVmVjaitYc1kxT2M0ZE9JMWJQZGc4WmJEeVNWQUpSWlZ2TitGYWNnNFVpL3RINFFtVkdDQkFPeWFacFYrRFRJUmZ2a001enVkVWJWU0NoQ2k4SFlBR3lNaWNMQVE4NGN3NGxDZlZWNldjM0lQUUJKaVNQaHhoUCtuVk1TZlB3VHhVWTRSVVBDQmdvOGlnNVZIdCtmRHd6TVh6dml1V3E4ek5pdVhBVS9Ic1ZMY3NJcjVYZmFpMUxpbFZYVDFVWFNUS0ptbG9EV1NBYW1qenBVLzRERkRwczBsRFM1UUJxcUhObHo3aE0wQ2x6eVlOTFZFR3FJWTJYL3FFendDVlBwczB0RVFab0JyYWZPa1RQZ05VK216UzBCSmxnR3BvODZWUCtBeFE2Yk5KUTB1VUFhcWh6WmMrNFROQXBjOG1EUzFSQnFpR05sLzZoTThBbFQ2Yk5MUkVHYUFhMm56cEV6NERWUHBzMHRBU1pZQnFhUE9sVC9nTVVPbXpTVU5MbEFHcW9jMlhQdUV6UUtYUEpnMHRVUWFvaGpaZitvVC9mMTdYYnFmM0d2TTZBQUFBQUVsRlRrU3VRbUNDIi8+DQo8L2RlZnM+DQo8L3N2Zz4NCg==";

// Simple SVG icons as data URLs for PDF - using proper encoding
const bedIcon = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIGZpbGw9IiM0NDQiIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHJlY3QgeD0iMiIgeT0iMTAiIHdpZHRoPSIyMCIgaGVpZ2h0PSI4IiByeD0iMiIvPjxyZWN0IHg9IjQiIHk9IjYiIHdpZHRoPSI2IiBoZWlnaHQ9IjQiIHJ4PSIyIi8+PC9zdmc+';
const bathIcon = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIGZpbGw9IiM0NDQiIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHJlY3QgeD0iNSIgeT0iMTAiIHdpZHRoPSIxNCIgaGVpZ2h0PSI4IiByeD0iMiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iNyIgcj0iMyIvPjwvc3ZnPg==';
const areaIcon = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIGZpbGw9IiM0NDQiIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHJlY3QgeD0iMyIgeT0iMyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiByeD0iMiIvPjwvc3ZnPg==';

// Improved PDF styles
const pdfStyles = StyleSheet.create({
  page: { paddingBottom: 40, fontFamily: 'Helvetica', backgroundColor: '#faf9f6', position: 'relative' },
  header: { backgroundColor: '#c39a01', padding: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 0 },
  logo: { width: 90, height: 32, marginRight: 18 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', letterSpacing: 1 },
  heroBanner: { width: '100%', height: 140, position: 'relative', marginBottom: 18 },
  heroImage: { width: '100%', height: 140, objectFit: 'cover', borderBottomLeftRadius: 12, borderBottomRightRadius: 12 },
  heroOverlay: { position: 'absolute', left: 0, top: 0, width: '100%', height: 140, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 32 },
  heroText: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 4, textShadow: '0 2px 8px #000' },
  heroSubText: { color: '#fff', fontSize: 12, fontWeight: 500, textShadow: '0 2px 8px #000' },
  sectionCard: { backgroundColor: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #eee', marginHorizontal: 24, marginBottom: 22, padding: 18 },
  sectionCardGallery: { backgroundColor: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #eee', marginHorizontal: 24, marginBottom: 60, padding: 18, marginTop: 40 },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#c39a01', marginBottom: 10, letterSpacing: 0.5 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 12 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  featureItem: { width: '48%', flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  featureIcon: { width: 16, height: 16, marginRight: 7 },
  featureLabel: { fontWeight: 'bold', fontSize: 12, color: '#444', marginRight: 4 },
  featureValue: { fontSize: 12, color: '#222' },
  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8, marginTop: 16 },
  image: { width: 160, height: 100, objectFit: 'cover', borderRadius: 6, marginRight: 8, marginBottom: 8 },
  agentCard: { backgroundColor: '#fffbe6', borderRadius: 8, marginHorizontal: 24, marginBottom: 18, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  agentAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  agentInfo: { flexDirection: 'column' },
  agentName: { fontWeight: 'bold', fontSize: 13, color: '#c39a01', marginBottom: 2 },
  agentContact: { fontSize: 12, color: '#444' },
  footerBar: { backgroundColor: '#c39a01', height: 24, justifyContent: 'center', alignItems: 'center', position: 'absolute', left: 0, right: 0, bottom: 0 },
  footerText: { color: '#fff', fontSize: 10, textAlign: 'center', width: '100%' },
  // Table styles for comparable sales
  tableContainer: { marginTop: 16 },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: '#f7f7f7', borderBottom: '1px solid #ddd' },
  tableHeaderCell: { padding: 8, fontSize: 10, fontWeight: 'bold', color: '#000', textAlign: 'left', borderBottom: '1px solid #ddd' },
  tableRow: { borderBottom: '1px solid #eee' },
  tableRowAlt: { backgroundColor: '#faf9f6', borderBottom: '1px solid #eee' },
  tableCell: { padding: 8, fontSize: 9, color: '#333', textAlign: 'left', borderBottom: '1px solid #eee' },
  tableCellPrice: { padding: 8, fontSize: 9, color: '#c39a01', fontWeight: 'bold', textAlign: 'left', borderBottom: '1px solid #eee' },
  noDataCell: { padding: 16, fontSize: 10, color: '#666', textAlign: 'center', fontStyle: 'italic' },
});

// Helper for formatting numbers with commas
const formatNumber = (val) => {
  const num = Number(val);
  return !isNaN(num) && isFinite(num) ? num.toLocaleString() : val;
};

const PropertyPDFDocument = ({ property, comps = [], rentComps = [] }) => (
  <Document>
    <Page size="A4" style={pdfStyles.page}>
      {/* Header */}
      <View style={pdfStyles.header}>
        <Image src={OFFMARKET_LOGO_SVG} style={pdfStyles.logo} />
        <Text style={pdfStyles.headerTitle}>Property Details</Text>
      </View>
      {/* Hero Banner */}
      {property.images && property.images.length > 0 && (
        <View style={pdfStyles.heroBanner}>
          <Image src={property.images[property.mainPhotoIndex || 0]} style={pdfStyles.heroImage} />
          <View style={pdfStyles.heroOverlay}>
            <Text style={pdfStyles.heroText}>{property.title}</Text>
            <Text style={pdfStyles.heroSubText}>{property.location?.address?.streetAddress}  {property.location?.address?.city}</Text>
          </View>
        </View>
      )}
      {/* Agent/Contact Card at Top */}
      {property.user && (
        <View style={pdfStyles.agentCard}>
          {property.user.imgUrl || property.user.avatar ? (
            <Image src={property.user.imgUrl || property.user.avatar} style={pdfStyles.agentAvatar} />
          ) : null}
          <View style={pdfStyles.agentInfo}>
            <Text style={pdfStyles.agentName}>{property.user.name || 'Agent'}</Text>
            {property.user.email && <Text style={pdfStyles.agentContact}>{property.user.email}</Text>}
            {property.user.phone && <Text style={pdfStyles.agentContact}>{property.user.phone}</Text>}
          </View>
        </View>
      )}
      {/* Overview Card */}
      <View style={pdfStyles.sectionCard}>
        <Text style={pdfStyles.sectionTitle}>Overview</Text>
        <View style={pdfStyles.featureGrid}>
          <View style={pdfStyles.featureItem}>
            <Image src={bedIcon} style={pdfStyles.featureIcon} />
            <Text style={pdfStyles.featureLabel}>Beds:</Text>
            <Text style={pdfStyles.featureValue}>{property.bedrooms}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Image src={bathIcon} style={pdfStyles.featureIcon} />
            <Text style={pdfStyles.featureLabel}>Baths:</Text>
            <Text style={pdfStyles.featureValue}>{property.bathrooms}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Image src={areaIcon} style={pdfStyles.featureIcon} />
            <Text style={pdfStyles.featureLabel}>Area:</Text>
            <Text style={pdfStyles.featureValue}>{property.area} m²</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Price:</Text>
                            <Text style={[pdfStyles.featureValue, { color: '#c39a01', fontWeight: 'bold' }]}>${formatNumber(property.price)}</Text>
          </View>
        </View>
      </View>
      {/* Features Card */}
      <View style={pdfStyles.sectionCard}>
        <Text style={pdfStyles.sectionTitle}>Features</Text>
        <View style={pdfStyles.featureGrid}>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Status:</Text>
            <Text style={pdfStyles.featureValue}>{property.status}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Condition:</Text>
            <Text style={pdfStyles.featureValue}>{property.condition}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Year Built:</Text>
            <Text style={pdfStyles.featureValue}>{property.yearBuilt || '-'}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>View:</Text>
            <Text style={pdfStyles.featureValue}>{property.view || '-'}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Parking:</Text>
            <Text style={pdfStyles.featureValue}>{property.parkingType || '-'}</Text>
          </View>
          <View style={pdfStyles.featureItem}>
            <Text style={pdfStyles.featureLabel}>Roof Type:</Text>
            <Text style={pdfStyles.featureValue}>{property.roofType || '-'}</Text>
          </View>
        </View>
      </View>
      {/* Address Card */}
      <View style={pdfStyles.sectionCard}>
        <Text style={pdfStyles.sectionTitle}>Address</Text>
        <Text style={pdfStyles.featureValue}>
          {property.location?.address?.streetAddress}, {property.location?.address?.city}, {property.location?.address?.state}, {property.location?.address?.country} {property.location?.address?.zipCode}
        </Text>
      </View>
      {/* Description Card */}
      {property.description && (
        <View style={pdfStyles.sectionCard}>
          <Text style={pdfStyles.sectionTitle}>Description</Text>
          <Text style={[pdfStyles.featureValue, { lineHeight: 1.4, marginTop: 8 }]}>
            {property.description}
          </Text>
        </View>
      )}
      {/* Comparable Sales Card */}
      <View style={pdfStyles.sectionCard} break>
        <Text style={pdfStyles.sectionTitle}>Comparable Sales (COMPS)</Text>
        <Text style={[pdfStyles.featureValue, { fontSize: 10, color: '#666', marginBottom: 12 }]}>
          Recent sales of similar properties to estimate value
        </Text>
        <View style={pdfStyles.tableContainer}>
          <View style={pdfStyles.table}>
            {/* Table Header */}
            <View style={pdfStyles.tableHeader}>
              <View style={{ flexDirection: 'row' }}>
                <Text style={[pdfStyles.tableHeaderCell, { width: '25%' }]}>Address</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '20%' }]}>City</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '20%' }]}>Last Sale Price</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '12%' }]}>Beds</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '12%' }]}>Baths</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '11%' }]}>Area</Text>
              </View>
            </View>
            {/* Table Body */}
            {comps.length === 0 ? (
              <View style={pdfStyles.tableRow}>
                <Text style={[pdfStyles.noDataCell, { width: '100%' }]}>No comparable sales found.</Text>
              </View>
            ) : (
              comps.map((row, idx) => (
                <View key={idx} style={idx % 2 === 0 ? pdfStyles.tableRow : pdfStyles.tableRowAlt}>
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={[pdfStyles.tableCell, { width: '25%' }]}>{row.address || '-'}</Text>
                    <Text style={[pdfStyles.tableCell, { width: '20%' }]}>{row.city || '-'}</Text>
                    <Text style={[pdfStyles.tableCellPrice, { width: '20%' }]}>
                      ${row.lastSalePrice ? formatNumber(row.lastSalePrice) : '-'}
                    </Text>
                    <Text style={[pdfStyles.tableCell, { width: '12%' }]}>{row.bedrooms || '-'}</Text>
                    <Text style={[pdfStyles.tableCell, { width: '12%' }]}>{row.bathrooms || '-'}</Text>
                    <Text style={[pdfStyles.tableCell, { width: '11%' }]}>{row.area || '-'}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </View>
      {/* Regular Rent Card */}
      <View style={pdfStyles.sectionCard} break>
        <Text style={pdfStyles.sectionTitle}>Regular Rent</Text>
        <Text style={[pdfStyles.featureValue, { fontSize: 10, color: '#666', marginBottom: 12 }]}>
          Recent rental prices of similar properties
        </Text>
        <View style={pdfStyles.tableContainer}>
          <View style={pdfStyles.table}>
            {/* Table Header */}
            <View style={pdfStyles.tableHeader}>
              <View style={{ flexDirection: 'row' }}>
                <Text style={[pdfStyles.tableHeaderCell, { width: '25%' }]}>Address</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '20%' }]}>City</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '20%' }]}>Rent Price</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '12%' }]}>Beds</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '12%' }]}>Baths</Text>
                <Text style={[pdfStyles.tableHeaderCell, { width: '11%' }]}>Area</Text>
              </View>
            </View>
            {/* Table Body */}
            {rentComps.length === 0 ? (
              <View style={pdfStyles.tableRow}>
                <Text style={[pdfStyles.noDataCell, { width: '100%' }]}>No rent data found.</Text>
              </View>
            ) : (
              rentComps.map((row, idx) => (
                <View key={idx} style={idx % 2 === 0 ? pdfStyles.tableRow : pdfStyles.tableRowAlt}>
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={[pdfStyles.tableCell, { width: '25%' }]}>{row.address || '-'}</Text>
                    <Text style={[pdfStyles.tableCell, { width: '20%' }]}>{row.city || '-'}</Text>
                    <Text style={[pdfStyles.tableCellPrice, { width: '20%' }]}>
                      ${row.rent ? formatNumber(row.rent) : '-'}
                    </Text>
                    <Text style={[pdfStyles.tableCell, { width: '12%' }]}>{row.bedrooms || '-'}</Text>
                    <Text style={[pdfStyles.tableCell, { width: '12%' }]}>{row.bathrooms || '-'}</Text>
                    <Text style={[pdfStyles.tableCell, { width: '11%' }]}>{row.area || '-'}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </View>
      {/* Gallery Card */}
      {property.images && property.images.length > 0 && (
        <View style={pdfStyles.sectionCardGallery} break>
          <Text style={pdfStyles.sectionTitle}>Gallery</Text>
          <View style={pdfStyles.imageGrid}>
            {property.images.map((img, idx) => (
              <Image key={idx} src={img} style={pdfStyles.image} />
            ))}
          </View>
        </View>
      )}
      {/* Gold Footer Bar */}
      <View style={pdfStyles.footerBar} fixed>
        <Text style={pdfStyles.footerText}>
          © {new Date().getFullYear()} DealsOffMarket – www.dealsoffmarket.com
        </Text>
      </View>
    </Page>
  </Document>
);

const PropertyDetailPage = () => {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useApp();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['property-detail', propertyId],
    queryFn: () => ApiService.getPropertyById(propertyId),
    enabled: !!propertyId,
  });
  const property = data?.data;
  if(!isLoading && !isError && !error) {
    document.title = property.title;
  }
  
  // Fetch comparable sales data
  const { data: compsData } = useQuery({
    queryKey: ['comps', propertyId],
    queryFn: () => ApiService.getComparableSales(propertyId),
    enabled: !!propertyId,
    retry: false,
  });
  const comps = compsData?.data || [];
  
  // Fetch rent data
  const { data: rentData } = useQuery({
    queryKey: ['rent-comps', propertyId],
    queryFn: () => ApiService.getRegularReport(propertyId),
    enabled: !!propertyId,
    retry: false,
  });
  const rentComps = rentData?.data || [];
  // Define responsive maxWidth for containers
  const containerMaxWidth = { xs: '100%', sm: '600px', md: '900px', lg: '1230px', xl: '1600px' };
  const [pdfDialogOpen, setPdfDialogOpen] = React.useState(false);
  // Map dialog state
  const [mapDialogOpen, setMapDialogOpen] = React.useState(false);
  // Offer dialog state
  const [offerDialogOpen, setOfferDialogOpen] = React.useState(false);
  const [offerForm, setOfferForm] = React.useState({
    firstName: '',
    phone: '',
    email: '',
    message: '',
    agree: false,
  });
  const [offerFormError, setOfferFormError] = React.useState({});
  const [offerFormSubmitted, setOfferFormSubmitted] = React.useState(false);

  if (isLoading) {
    return (
      <Box sx={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader message="Loading property details..." size={60} fontSize={20} />
      </Box>
    );
  }
  if (isError || !property) {
    return <Box sx={{ minHeight: 400, color: 'red', textAlign: 'center' }}>{error?.message || 'Failed to load property.'}</Box>;
  }
  // PDF download handler
  const handleDownloadPDF = async () => {
    setPdfDialogOpen(false);
    const blob = await pdf(<PropertyPDFDocument property={property} comps={comps} rentComps={rentComps} />).toBlob();
    saveAs(blob, `${property.title || 'property'}.pdf`);
  };
  // Copy handler
  const handleCopy = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert('Page URL copied!');
  };
  // Offer dialog handlers
  const handleOfferInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setOfferForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };
  const validateOfferForm = () => {
    const errors = {};
    if (!offerForm.firstName.trim()) errors.firstName = 'First name required';
    if (!offerForm.phone.trim()) errors.phone = 'Phone required';
    if (!offerForm.email.trim()) errors.email = 'Email required';
    if (!offerForm.message.trim()) errors.message = 'Message required';
    if (!offerForm.agree) errors.agree = 'You must agree to terms';
    return errors;
  };
  const handleOfferSubmit = async (e) => {
    e.preventDefault();
    
    // Check if user is logged in
    if (!isAuthenticated) {
      toast.error('Sign In to send an offer');
      setOfferDialogOpen(false);
      navigate('/login');
      return;
    }
    
    const errors = validateOfferForm();
    setOfferFormError(errors);
    if (Object.keys(errors).length === 0) {
      setOfferFormSubmitted(true);
      try {
        // 1. Get or create chat with property owner
        const chatRes = await ApiService.getChatId(property.user._id, property._id);
        const chatId = chatRes.data;
        if (!chatId) throw new Error('Failed to create chat');
        // 2. Send the offer message
        const formattedMessage =
          `Contact Information:\n` +
          `Name: ${offerForm.firstName}\n` +
          `Phone: ${offerForm.phone}\n` +
          `Email: ${offerForm.email}\n` +
          `Message: ${offerForm.message}`;
        await ApiService.sendMessage(chatId, formattedMessage, Date.now().toString());
        // 3. Redirect to chat
        toast.success('Offer sent and chat started!');
      setTimeout(() => {
        setOfferDialogOpen(false);
          setOfferFormSubmitted(false);
          setOfferForm({ firstName: '', phone: '', email: '', message: '', agree: false });
          navigate(`/user/inbox?chatId=${chatId}`);
        }, 1200);
      } catch (err) {
        toast.error('Failed to send offer: ' + (err.message || 'Unknown error'));
        setOfferFormSubmitted(false);
      }
    }
  };
  return (
    <Box>
      <Navbar />
      
      {/* Top Section: Title, Location, and Buttons */}
      
      <Box sx={{ pt: 4, pb: 2, bgcolor: 'background.paper' }}> 
        <Container maxWidth={false} sx={{ maxWidth:containerMaxWidth }}>
          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: { xs: 2, sm: 3 }, 
          }}>
            
            <Box sx={{ flexShrink: { sm: 1 } }}> 
              <Typography  component="h1" sx={{ fontWeight: 650, color: '#da9500', mb: 1.5,fontSize:26 }}>
                {property.title}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                <img src={LocationSvg} alt="Location Icon" style={{ width: '25px', height: '22px', marginRight: '4px' }} />
                <Typography  sx={{fontWeight:650,fontSize:22}}>
                  {property.location?.address?.streetAddress}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1,mt:2 }}>
                 {/* Map Icon */}
                 <IconButton
                   onClick={() => setMapDialogOpen(true)}
                   title="View on Map"
                   sx={{
                     border: '1.5px solid #da9500',
                     borderRadius: '8px',
                     p: 0.7,
                     boxShadow: 1,
                     '&:hover': {
                       borderColor: '#b87a00',
                       boxShadow: 3,
                       background: '#fffbe6',
                     },
                   }}
                 >
                   <MapIcon sx={{ color: '#da9500', fontSize: 20 }} />
                 </IconButton>
                 {/* Copy Icon */}
                 <IconButton
                   onClick={handleCopy}
                   title="Copy Page URL"
                   sx={{
                     border: '1.5px solid #da9500',
                     borderRadius: '8px',
                     p: 0.7,
                     boxShadow: 1,
                     '&:hover': {
                       borderColor: '#b87a00',
                       boxShadow: 3,
                       background: '#fffbe6',
                     },
                   }}
                 >
                   <img src={CopySvg} alt="Copy" style={{ width: 20, height: 20 }} />
                 </IconButton>
                 {/* PDF Icon */}
                 <IconButton
                   onClick={() => setPdfDialogOpen(true)}
                   title="Download PDF"
                   sx={{
                     border: '1.5px solid #da9500',
                     borderRadius: '8px',
                     p: 0.7,
                     boxShadow: 1,
                     '&:hover': {
                       borderColor: '#b87a00',
                       boxShadow: 3,
                       background: '#fffbe6',
                     },
                   }}
                 >
                   <img src={PdfSvg} alt="PDF" style={{ width: 20, height: 20 }} />
                 </IconButton>
               <Button 
                 variant="contained" 
                 title="Make an Offer"
                 //  endIcon={<LocationOnIcon />}
                 sx={{ 
                   textTransform: 'none',
                   backgroundColor:"primary.main", // Use primary color for background
                   color:"white",
                   px: 2,
                   fontSize:14,
                   fontWeight:800,
                   minWidth:120
                 }}
                 onClick={() => setOfferDialogOpen(true)}
               >
                    $ {formatNumber(property.price)}
               </Button>
               </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1.5 }}> {/* Column layout, align items to the end, gap between buttons */}
               {/* <Button 
                 variant="outlined" 
                 sx={{ 
                   textTransform: 'none',
                   color: '#da9500', // Gold color
                   borderColor: '#da9500', // Gold border
                   fontWeight: 600,
                   minWidth:140,
                   '&:hover': { borderColor: '#b87a00' }
                 }}
               >
                 ${formatNumber(property.price)}
               </Button> */}
               
            </Box>
          </Box>
        </Container>
      </Box>

      <Box sx={{ py: 4, bgcolor: '#D9D9D9' }}> 
        <Container maxWidth={false} sx={{ maxWidth: containerMaxWidth }}>
          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 4, md: 3 }, 
          }}>
            <Box sx={{ width: { xs: '100%', md: '75%' } }}> 
              <ImageSlider images={property.images} /> 

              
              <Box mt={3} sx={{ maxWidth: { xs: '900px', xl: '1400px' } }} >
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<LocalOfferIcon />} text={`$${formatNumber(property.price)}`} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<KingBedIcon />} text={`${property.bedrooms} Bedrooms`} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<BathtubIcon />} text={`${property.bathrooms} Bathrooms`} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<StraightenIcon />} text={`${property.area} M²`} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<PersonIcon />} text={property.status} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<LandscapeIcon />} text={property.view || 'N/A'} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<GarageIcon />} text={property.parkingType || 'N/A'} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<BuildIcon />} text={property.condition || 'N/A'} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <PropertyDetailItem icon={<ApartmentIcon />} text={property.roofType || 'N/A'} />
                  </Grid>
                </Grid>
              </Box>

              {/* Property Description Section */}
              {property.description && (
                <Box mt={4} sx={{ 
                  backgroundColor: '#fff', 
                  borderRadius: 2, 
                  p: 3, 
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  border: '1px solid #e0e0e0'
                }}>
                  <Typography 
                    variant="h6" 
                    component="h2" 
                    sx={{ 
                      fontWeight: 600, 
                      color: '#da9500', 
                      mb: 2,
                      fontSize: '1.25rem'
                    }}
                  >
                    Property Description
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      color: '#333', 
                      lineHeight: 1.6,
                      fontSize: '1rem',
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {property.description}
                  </Typography>
                </Box>
              )}
            
              <ComparableSalesTable propertyId={property._id} property={property} />

            </Box>

        
            <Box sx={{ width: { xs: '100%', md: '25%' } }}> 
              <ProductDetails property={property} 
                onMakeOffer={() => setOfferDialogOpen(true)}
              /> 
              <CapRateCalculator property={property} />
            </Box>
          </Box>
        </Container>
      </Box>

      <Dialog
        open={pdfDialogOpen}
        onClose={() => setPdfDialogOpen(false)}
        aria-labelledby="pdf-download-dialog-title"
        TransitionComponent={Slide}
      >
        <DialogTitle id="pdf-download-dialog-title">Download Property PDF</DialogTitle>
        <DialogContent>
          <Typography>Do you want to download the property details as a PDF?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPdfDialogOpen(false)} color="secondary">Cancel</Button>
          <Button onClick={handleDownloadPDF} color="primary" variant="contained">Download</Button>
        </DialogActions>
      </Dialog>
      {/* Make an Offer Dialog */}
      <Dialog
        open={offerDialogOpen}
        onClose={() => setOfferDialogOpen(false)}
        aria-labelledby="make-offer-dialog-title"
        TransitionComponent={Slide}
      >
        <DialogTitle id="make-offer-dialog-title">Make an Offer</DialogTitle>
        <DialogContent>
          {offerFormSubmitted ? (
            <Typography color="success.main" sx={{ py: 2 }}>Thank you! Your offer has been sent.</Typography>
          ) : (
          <Box component="form" onSubmit={handleOfferSubmit} sx={{ mt: 1, minWidth: 320 }}>
            <Stack spacing={2}>
              <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>First Name</Typography>
                  <input
                    name="firstName"
                    value={offerForm.firstName}
                    onChange={handleOfferInputChange}
                    style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ccc' }}
                  />
                  {offerFormError.firstName && <Typography color="error" variant="caption">{offerFormError.firstName}</Typography>}
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>Phone Number</Typography>
                <input
                  name="phone"
                  value={offerForm.phone}
                  onChange={handleOfferInputChange}
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ccc' }}
                />
                {offerFormError.phone && <Typography color="error" variant="caption">{offerFormError.phone}</Typography>}
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>Email</Typography>
                <input
                  name="email"
                  type="email"
                  value={offerForm.email}
                  onChange={handleOfferInputChange}
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ccc' }}
                />
                {offerFormError.email && <Typography color="error" variant="caption">{offerFormError.email}</Typography>}
              </Box>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>Message</Typography>
                <textarea
                  name="message"
                  value={offerForm.message}
                  onChange={handleOfferInputChange}
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ccc', minHeight: 60 }}
                />
                {offerFormError.message && <Typography color="error" variant="caption">{offerFormError.message}</Typography>}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <input
                  name="agree"
                  type="checkbox"
                  checked={offerForm.agree}
                  onChange={handleOfferInputChange}
                  style={{ marginRight: 8 }}
                />
                <Typography variant="body2">
                  I agree to terms & conditions provided by the company. By providing my phone number, I agree to receive text messages from dealsoffmarket.com.
                </Typography>
              </Box>
              {offerFormError.agree && <Typography color="error" variant="caption">{offerFormError.agree}</Typography>}
            </Stack>
          </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setOfferDialogOpen(false)} 
            variant="outlined"
            sx={{ color: '#111', borderColor: '#111', '&:hover': { borderColor: '#333', color: '#333', background: '#fafafa' } }}
          >
            Cancel
          </Button>
          {!offerFormSubmitted && (
            <Button onClick={handleOfferSubmit} color="primary" variant="contained">Send Message</Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Map Dialog */}
      <Dialog
        open={mapDialogOpen}
        onClose={() => setMapDialogOpen(false)}
        aria-labelledby="map-dialog-title"
        TransitionComponent={Slide}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle id="map-dialog-title">
          Property Location
        </DialogTitle>
        <DialogContent>
          <Box sx={{ height: 400, width: '100%', borderRadius: 2, overflow: 'hidden' }}>
            {property.location?.coordinates && Array.isArray(property.location.coordinates) && property.location.coordinates.length === 2 ? (
              <iframe
                src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM&q=${property.location.coordinates[1]},${property.location.coordinates[0]}&zoom=15`}
                width="100%"
                height="400"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Property Location"
              />
            ) : (
              <Box sx={{ height: 400, width: '100%', bgcolor: '#f5f5f5', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Box sx={{ textAlign: 'center' }}>
                  <LocationOnIcon sx={{ fontSize: 60, color: '#da9500', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Map View
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {property.location?.address?.streetAddress}, {property.location?.address?.city}, {property.location?.address?.state}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Map coordinates not available
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMapDialogOpen(false)} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default PropertyDetailPage; 