/**
 * Support Page
 * Provides help and support for microloan users
 * Location: /pages/Support.tsx
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { OnsenCard } from "@/components/ui/onsen-card";
import { OnsenButton } from "@/components/ui/onsen-button";
import { OnsenList, OnsenListItem } from "@/components/ui/onsen-list";
import { MessageCircle, Phone, Mail, HelpCircle, FileText, Clock, AlertCircle, CheckCircle } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";

const Support = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const faqCategories = [
    {
      id: 'application',
      title: 'Microloan Application',
      icon: <FileText className="h-5 w-5" />,
      faqs: [
        {
          question: 'How do I apply for a microloan?',
          answer: 'You can apply for a microloan by clicking "Apply for Microloan" on your dashboard. The process takes about 10 minutes and requires basic personal and employment information.'
        },
        {
          question: 'What documents do I need?',
          answer: 'You\'ll need a valid ID (passport or national ID), recent payslip (last 30 days), bank statement (last 3 months), and your employer details.'
        },
        {
          question: 'How long does approval take?',
          answer: 'Our AI-powered system typically processes applications within 24 hours. You\'ll receive a notification once your application is reviewed.'
        }
      ]
    },
    {
      id: 'repayment',
      title: 'Repayments',
      icon: <CheckCircle className="h-5 w-5" />,
      faqs: [
        {
          question: 'How do I make repayments?',
          answer: 'You can make repayments through the Payments page. We accept bank transfers and mobile money payments. Repayments are automatically deducted on the due date.'
        },
        {
          question: 'What if I miss a payment?',
          answer: 'Contact us immediately if you\'re having trouble making a payment. We offer flexible repayment options and can help you create a payment plan.'
        },
        {
          question: 'Can I pay early?',
          answer: 'Yes! You can make early repayments without any penalties. Early repayment may also reduce your total interest charges.'
        }
      ]
    },
    {
      id: 'account',
      title: 'Account & Security',
      icon: <AlertCircle className="h-5 w-5" />,
      faqs: [
        {
          question: 'How secure is my information?',
          answer: 'We use bank-grade security to protect your personal and financial information. All data is encrypted and stored securely in compliance with Namibian regulations.'
        },
        {
          question: 'What if I forget my password?',
          answer: 'You can reset your password through the login page. We\'ll send a secure link to your registered email address.'
        },
        {
          question: 'How do I update my contact information?',
          answer: 'You can update your contact information in your Profile settings. Please keep this information current to ensure you receive important notifications.'
        }
      ]
    }
  ];

  const contactMethods = [
    {
      icon: <Phone className="h-6 w-6" />,
      title: 'Phone Support',
      description: 'Speak with our microloan specialists',
      contact: '+264 61 123 4567',
      availability: 'Mon-Fri: 8AM-6PM',
      action: () => window.open('tel:+264611234567')
    },
    {
      icon: <Mail className="h-6 w-6" />,
      title: 'Email Support',
      description: 'Get help via email',
      contact: 'support@buffr.com',
      availability: 'Response within 24 hours',
      action: () => window.open('mailto:support@buffr.com')
    },
    {
      icon: <MessageCircle className="h-6 w-6" />,
      title: 'Live Chat',
      description: 'Chat with our AI assistant',
      contact: 'Available 24/7',
      availability: 'Instant responses',
      action: () => navigate('/chat')
    }
  ];

  return (
    <PageContainer className="py-8">
      <PageSection>
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold">Support Center</h1>
            <p className="text-muted-foreground mt-2">
              Get help with your microloan application and account
            </p>
          </div>

          {/* Contact Methods */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {contactMethods.map((method, index) => (
              <OnsenCard key={index} className="text-center">
                <div className="p-6">
                  <div className="text-blue-500 mb-4 flex justify-center">
                    {method.icon}
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{method.title}</h3>
                  <p className="text-muted-foreground mb-4">{method.description}</p>
                  <div className="text-sm font-medium mb-2">{method.contact}</div>
                  <div className="text-xs text-muted-foreground mb-4">{method.availability}</div>
                  <OnsenButton 
                    type="outline" 
                    onClick={method.action}
                    className="w-full"
                  >
                    Contact Us
                  </OnsenButton>
                </div>
              </OnsenCard>
            ))}
          </div>

          {/* FAQ Section */}
          <OnsenCard>
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-6">Frequently Asked Questions</h2>
              
              {/* Category Tabs */}
              <div className="flex flex-wrap gap-2 mb-6">
                {faqCategories.map((category) => (
                  <OnsenButton
                    key={category.id}
                    type={selectedCategory === category.id ? "primary" : "outline"}
                    onClick={() => setSelectedCategory(
                      selectedCategory === category.id ? null : category.id
                    )}
                    className="flex items-center space-x-2"
                  >
                    {category.icon}
                    <span>{category.title}</span>
                  </OnsenButton>
                ))}
              </div>

              {/* FAQ Content */}
              {selectedCategory && (
                <div className="space-y-4">
                  {faqCategories
                    .find(cat => cat.id === selectedCategory)
                    ?.faqs.map((faq, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h3 className="font-semibold mb-2">{faq.question}</h3>
                        <p className="text-muted-foreground">{faq.answer}</p>
                      </div>
                    ))}
                </div>
              )}

              {!selectedCategory && (
                <div className="text-center py-8">
                  <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Select a category above to view frequently asked questions
                  </p>
                </div>
              )}
            </div>
          </OnsenCard>

          {/* Quick Actions */}
          <OnsenCard className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <OnsenButton 
                  type="outline" 
                  onClick={() => navigate('/loan-application')}
                  className="h-16 flex flex-col"
                >
                  <FileText className="h-6 w-6 mb-2" />
                  <span>Apply for Microloan</span>
                </OnsenButton>
                <OnsenButton 
                  type="outline" 
                  onClick={() => navigate('/payments')}
                  className="h-16 flex flex-col"
                >
                  <CheckCircle className="h-6 w-6 mb-2" />
                  <span>Make Repayment</span>
                </OnsenButton>
                <OnsenButton 
                  type="outline" 
                  onClick={() => navigate('/profile')}
                  className="h-16 flex flex-col"
                >
                  <AlertCircle className="h-6 w-6 mb-2" />
                  <span>Update Profile</span>
                </OnsenButton>
                <OnsenButton 
                  type="outline" 
                  onClick={() => navigate('/chat')}
                  className="h-16 flex flex-col"
                >
                  <MessageCircle className="h-6 w-6 mb-2" />
                  <span>AI Assistant</span>
                </OnsenButton>
              </div>
            </div>
          </OnsenCard>
        </div>
      </PageSection>
    </PageContainer>
  );
};

export default Support;
